"""
MongoDB Connection Test Script
Run this to verify your MongoDB Atlas connection before starting the app
"""

from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, OperationFailure
import certifi
from dotenv import load_dotenv
import os
import sys

def test_connection():
    """Test MongoDB Atlas connection with detailed feedback"""
    
    print("=" * 60)
    print("🔍 MongoDB Connection Test")
    print("=" * 60)
    
    # Load environment variables
    load_dotenv()
    MONGODB_URI = os.getenv("MONGODB_URI")
    DATABASE_NAME = os.getenv("DATABASE_NAME", "price_negotiator")
    
    # Check if URI exists
    if not MONGODB_URI:
        print("❌ ERROR: MONGODB_URI not found in .env file!")
        print("\n📋 Please create a .env file with:")
        print("MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/")
        sys.exit(1)
    
    # Mask password for display
    uri_display = MONGODB_URI[:30] + "..." + MONGODB_URI[-20:] if len(MONGODB_URI) > 50 else MONGODB_URI
    print(f"\n📡 Attempting connection...")
    print(f"URI: {uri_display}")
    print(f"Database: {DATABASE_NAME}")
    
    try:
        print("\n⏳ Connecting to MongoDB Atlas...")
        
        # Create client with SSL configuration
        client = MongoClient(
            MONGODB_URI,
            serverSelectionTimeoutMS=10000,
            connectTimeoutMS=10000,
            socketTimeoutMS=10000,
            tls=True,
            tlsCAFile=certifi.where()
        )
        
        # Test connection
        print("⏳ Pinging server...")
        client.admin.command('ping')
        print("✅ Ping successful!")
        
        # Get server info
        server_info = client.server_info()
        print(f"✅ MongoDB version: {server_info['version']}")
        
        # List databases
        databases = client.list_database_names()
        print(f"✅ Available databases: {databases}")
        
        # Test database access
        db = client[DATABASE_NAME]
        collections = db.list_collection_names()
        print(f"✅ Collections in '{DATABASE_NAME}': {collections if collections else '(empty - will be created)'}")
        
        # Test write operation
        print("\n⏳ Testing write operation...")
        test_collection = db['connection_test']
        result = test_collection.insert_one({'test': 'success', 'timestamp': 'test'})
        print(f"✅ Write successful! Document ID: {result.inserted_id}")
        
        # Test read operation
        print("⏳ Testing read operation...")
        doc = test_collection.find_one({'test': 'success'})
        if doc:
            print(f"✅ Read successful! Retrieved: {doc}")
        
        # Cleanup
        test_collection.delete_one({'test': 'success'})
        print("✅ Cleanup completed")
        
        print("\n" + "=" * 60)
        print("🎉 SUCCESS! MongoDB connection is working perfectly!")
        print("=" * 60)
        print("\n✅ You're ready to run: python chatbot.py")
        
        return True
        
    except ConnectionFailure as e:
        print("\n" + "=" * 60)
        print("❌ CONNECTION FAILED!")
        print("=" * 60)
        print(f"\nError: {e}")
        print("\n🔧 Troubleshooting steps:")
        print("1. Check MongoDB Atlas IP Whitelist:")
        print("   → Go to Network Access")
        print("   → Add IP Address: 0.0.0.0/0 (for testing)")
        print("\n2. Verify credentials in connection string:")
        print("   → Username and password must be correct")
        print("   → Special characters in password must be URL-encoded")
        print("\n3. Check database user permissions:")
        print("   → User must have read/write access")
        print("\n4. Verify cluster is running:")
        print("   → Check MongoDB Atlas dashboard")
        return False
        
    except OperationFailure as e:
        print("\n" + "=" * 60)
        print("❌ AUTHENTICATION FAILED!")
        print("=" * 60)
        print(f"\nError: {e}")
        print("\n🔧 Fix:")
        print("1. Check username/password in MONGODB_URI")
        print("2. Ensure database user exists in MongoDB Atlas")
        print("3. Verify user has proper permissions")
        return False
        
    except Exception as e:
        print("\n" + "=" * 60)
        print("❌ UNEXPECTED ERROR!")
        print("=" * 60)
        print(f"\nError type: {type(e).__name__}")
        print(f"Error message: {e}")
        print("\n🔧 Suggestions:")
        print("1. Check your internet connection")
        print("2. Verify .env file format")
        print("3. Install/update certifi: pip install --upgrade certifi")
        return False

if __name__ == "__main__":
    success = test_connection()
    sys.exit(0 if success else 1)