# Demo Python file with various code quality issues
# This file is designed to showcase the code review system's capabilities

import os
import sys

# Global variables (code smell)
user_count = 0
user_data = []

# Function with too many parameters and responsibilities
def create_user(name, email, password, age, address, phone, country, city, zipcode, preferences):
    global user_count, user_data
    
    # No input validation
    user = {
        'name': name,
        'email': email,
        'password': password,  # Plain text password
        'age': age,
        'address': address,
        'phone': phone,
        'country': country,
        'city': city,
        'zipcode': zipcode,
        'preferences': preferences
    }
    
    # Direct mutation of global state
    user_data.append(user)
    user_count += 1
    
    print(f"Created user: {user}")  # Logging sensitive data
    
    return user

# Function with high complexity
def process_user_data(user):
    if user:
        if user['age']:
            if user['age'] > 18:
                if user['country'] == 'US':
                    if user['preferences']:
                        if 'premium' in user['preferences']:
                            return calculate_premium_benefits(user)
                        else:
                            return calculate_standard_benefits(user)
                    else:
                        return None
                else:
                    if user['age'] > 21:
                        return calculate_international_benefits(user)
                    else:
                        return None
            else:
                return None
        else:
            return None
    else:
        return None

# Missing function implementations
def calculate_premium_benefits(user):
    pass

def calculate_standard_benefits(user):
    pass

def calculate_international_benefits(user):
    pass

# Bad exception handling
def risky_operation():
    try:
        # Potentially dangerous operation
        result = 10 / 0
        return result
    except:  # Bare except clause
        pass  # Silently ignoring errors

# Inefficient algorithm
def find_user_by_email(email):
    # O(n) search when hash map would be O(1)
    for user in user_data:
        if user['email'] == email:
            return user
    return None

# Duplicate code
def validate_email_format(email):
    if '@' in email and '.' in email:
        return True
    return False

def check_email_validity(email):
    if '@' in email and '.' in email:  # Duplicate validation logic
        return True
    return False

# Security vulnerability - SQL injection risk (simulated)
def get_user_by_id(user_id):
    query = f"SELECT * FROM users WHERE id = {user_id}"  # SQL injection risk
    # Database execution would happen here
    return query

# Memory inefficient operation
def process_large_dataset():
    # Loading entire dataset into memory
    all_data = []
    for i in range(1000000):  # Large range
        all_data.append(i * 2)  # Could be done with generator
    
    return all_data

# Function with side effects and mixed responsibilities
def save_user_and_send_email(user):
    # Saving to database
    user_data.append(user)
    
    # Sending email (different responsibility)
    print(f"Sending email to {user['email']}")
    
    # Updating global counter (side effect)
    global user_count
    user_count += 1
    
    # Logging (another responsibility)
    print(f"User {user['name']} saved and emailed")
    
    return True

# Main execution without proper structure
if __name__ == "__main__":
    # No proper main function structure
    user1 = create_user("John", "john@example.com", "password123", 25, 
                       "123 Main St", "555-1234", "US", "New York", 
                       "10001", ["premium", "notifications"])
    
    result = process_user_data(user1)
    print(result)
    
    risky_operation()
    found_user = find_user_by_email("john@example.com")
    print(found_user)