
import time
import xml.etree.ElementTree as ET
from urllib.parse import urljoin, urlparse, urldefrag
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup

BASE_URL = "https://www.git.edu/"
DOMAIN = urlparse(BASE_URL).netloc.lower()

MAX_PAGES = 200
REQUEST_DELAY = 1.5

# Important pages to crawl even if the sitemap misses them.
SEED_URLS = [
    BASE_URL,
    "https://www.git.edu/programmes",
    "https://www.git.edu/programmes/ug",
    "https://www.git.edu/programmes/pg",
    "https://www.git.edu/programmes/dip",
    "https://www.git.edu/programmes/ug/cseai",
    "https://www.git.edu/about-kls-git",
    "https://www.git.edu/campus-life/placements",
    "https://www.git.edu/campus-life/facilities",
]

PRIORITY_WORDS = (
    "faculty", "staff", "hod", "head-of-department",
    "department", "programmes", "programme",
    "placement", "admission", "about", "research",
    "academic", "contact", "principal", "facilities",
    "syllabus", "curriculum", "infrastructure",
    "computer-science", "cse", "artificial-intelligence",
    "mechanical", "civil", "electrical", "electronics",
)

SKIP_EXTENSIONS = (
    ".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp",
    ".css", ".js", ".zip", ".mp4", ".mp3", ".pdf",
)


def normalize_url(url):
    """Normalize URLs and allow only pages on the official college domain."""
    url, _ = urldefrag(url)
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        return None

    if parsed.netloc.lower() not in (
        DOMAIN,
        "git.edu",
    ):
        return None

    if parsed.path.lower().endswith(SKIP_EXTENSIONS):
        return None

    normalized = parsed._replace(
        scheme="https",
        netloc=DOMAIN,
        query="",
        fragment="",
    ).geturl().rstrip("/")

    return normalized or BASE_URL.rstrip("/")


def page_priority(url):
    """Prioritize URLs likely to contain useful academic information."""
    path = urlparse(url).path.lower()
    return sum(word in path for word in PRIORITY_WORDS)


def collect_college_pages():
    session = requests.Session()
    session.headers.update({
        "User-Agent": "CampusAI-CollegeInfoBot/1.0"
    })

    # Check the website's crawling rules first.
    robots = RobotFileParser()
    robots_url = urljoin(BASE_URL, "robots.txt")

    try:
        response = session.get(robots_url, timeout=15)

        if response.status_code >= 500:
            print("Could not verify robots.txt; stopping safely.")
            return []

        if response.status_code == 200:
            robots.parse(response.text.splitlines())
        else:
            robots.parse(["User-agent: *", "Allow: /"])

    except requests.RequestException as error:
        print(f"Could not check robots.txt: {error}")
        return []

    crawl_delay = robots.crawl_delay("*") or REQUEST_DELAY
    crawl_delay = max(REQUEST_DELAY, crawl_delay)

    sitemap_urls = robots.site_maps() or [
        urljoin(BASE_URL, "sitemap.xml")
    ]

    visited = set()
    queued = set()
    collected_pages = []
    pages_to_visit = []

    def enqueue(url):
        """Add a URL once, provided it belongs to the college website."""
        url = normalize_url(url)

        if url and url not in visited and url not in queued:
            pages_to_visit.append(url)
            queued.add(url)

    # Add known important pages first.
    for seed_url in SEED_URLS:
        enqueue(seed_url)

    # Discover additional pages from the sitemap and nested sitemaps.
    sitemaps_to_read = list(sitemap_urls)
    read_sitemaps = set()

    while sitemaps_to_read:
        sitemap_url = sitemaps_to_read.pop(0)

        if sitemap_url in read_sitemaps:
            continue

        read_sitemaps.add(sitemap_url)

        try:
            response = session.get(sitemap_url, timeout=15)

            if not response.ok:
                continue

            root = ET.fromstring(response.content)

            for element in root.iter():
                if not element.tag.endswith("loc") or not element.text:
                    continue

                sitemap_entry = element.text.strip()

                if sitemap_entry.lower().endswith(".xml"):
                    sitemaps_to_read.append(sitemap_entry)
                else:
                    enqueue(sitemap_entry)

        except (
            requests.RequestException,
            ET.ParseError,
        ) as error:
            print(f"Could not read sitemap {sitemap_url}: {error}")

    while pages_to_visit and len(visited) < MAX_PAGES:
        # Visit academic and faculty pages before lower-priority pages.
        pages_to_visit.sort(
            key=page_priority,
            reverse=True,
        )

        url = pages_to_visit.pop(0)
        queued.discard(url)

        if url in visited:
            continue

        if not robots.can_fetch("*", url):
            print(f"Skipping disallowed URL: {url}")
            visited.add(url)
            continue

        visited.add(url)
        print(f"Reading ({len(visited)}/{MAX_PAGES}): {url}")

        try:
            response = session.get(url, timeout=20)

            if response.status_code == 429:
                print("Website rate limit reached; stopping crawl.")
                break

            response.raise_for_status()

            if "text/html" not in response.headers.get(
                "Content-Type", ""
            ).lower():
                continue

            soup = BeautifulSoup(response.text, "html.parser")

            # Remove elements that usually do not contain page information.
            for element in soup.select(
                "script, style, nav, footer, noscript, "
                "svg, iframe, form"
            ):
                element.decompose()

            title = (
                soup.title.get_text(" ", strip=True)
                if soup.title else url
            )

            # Extract text from the full remaining HTML document.
            content = soup.get_text(" ", strip=True)

            if len(content) > 100:
                collected_pages.append({
                    "url": url,
                    "title": title,
                    "content": content,
                })
                print(f"  Collected {len(content)} characters")
            else:
                print("  Skipping page with very little text")

            # Discover more internal links.
            for link in soup.find_all("a", href=True):
                discovered_url = urljoin(url, link["href"])
                enqueue(discovered_url)

        except requests.RequestException as error:
            print(f"Could not read {url}: {error}")

        finally:
            time.sleep(crawl_delay)

    return collected_pages


if __name__ == "__main__":
    pages = collect_college_pages()

    print(f"\nPages collected: {len(pages)}")

    for page in pages:
        print(f"\nTitle: {page['title']}")
        print(f"URL: {page['url']}")
        print(f"Characters: {len(page['content'])}")
