
from website_loader import collect_college_pages
from database import db
from datetime import datetime, timezone

collection = db["college_knowledge"]

def store_website_data():
    pages = collect_college_pages()

    if not pages:
        print("No pages collected. Nothing was stored.")
        return

    stored = 0

    for page in pages:
        if len(page["content"].strip()) < 200:
            print(f"Skipping short page: {page['url']}")
            continue

        document = {
            "url": page["url"],
            "title": page["title"],
            "content": page["content"],
            "source": "KLS GIT official website",
            "updated_at": datetime.now(timezone.utc)
        }

        collection.update_one(
            {"url": page["url"]},
            {"$set": document},
            upsert=True
        )

        stored += 1

    print(f"\nWebsite pages saved or updated: {stored}")
    print(f"Total pages in knowledge collection: {collection.count_documents({})}")

if __name__ == "__main__":
    store_website_data()
