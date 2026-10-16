import os
from pathlib import Path

import certifi
from dotenv import load_dotenv
from pymongo import MongoClient

# Load environment variables from backend/.env
load_dotenv(Path(__file__).resolve().parent / ".env")

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME", "campusai")

if not MONGODB_URI:
    raise ValueError(
        "MONGODB_URI is missing. Check the backend/.env file."
    )

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=10000,
    tlsCAFile=certifi.where(),
)

db = client[DATABASE_NAME]


def test_connection():
    try:
        client.admin.command("ping")
        print("MongoDB Atlas connected successfully!")
        print(f"Database selected: {DATABASE_NAME}")
    except Exception as error:
        print("MongoDB connection failed.")
        print(f"Error: {error}")
    finally:
        client.close()


if __name__ == "__main__":
    test_connection()