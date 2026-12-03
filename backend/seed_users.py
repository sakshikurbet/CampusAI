from pwdlib import PasswordHash
from database import db

password_hash = PasswordHash.recommended()
users_collection = db["users"]

users = [
    {
        "email": "student@campusai.local",
        "name": "CampusAI Student",
        "role": "Student",
        "hashed_password": password_hash.hash("StudentDemo123!"),
    },
    {
        "email": "admin@campusai.local",
        "name": "CampusAI Admin",
        "role": "Admin",
        "hashed_password": password_hash.hash("AdminDemo123!"),
    },
]

for user in users:
    users_collection.update_one(
        {"email": user["email"]},
        {"$set": user},
        upsert=True,
    )

print("Test users added to MongoDB successfully!")
print("Student: student@campusai.local")
print("Admin: admin@campusai.local")
print("Use the demo passwords shown in seed_users.py to test login.")