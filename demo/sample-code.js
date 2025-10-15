// Example JavaScript file for testing the code review system
// This file intentionally contains various issues for demonstration

var userName = "john_doe"; // Using var instead of const/let
var userAge = 25;
var isActive = true;

function getUserInfo(id) {
    // Missing input validation
    if (id) {
        var userData = {
            name: userName,
            age: userAge,
            active: isActive
        };
        
        // Potential bug: no error handling
        var result = processUserData(userData);
        
        console.log("Processing user:", result); // Console.log in production code
        
        return result;
    }
    // Missing else case and return statement
}

function processUserData(data) {
    // High complexity function with nested conditions
    if (data && data.name && data.age) {
        if (data.age > 18) {
            if (data.active === true) {
                // Duplicated logic
                var processed = {
                    fullName: data.name.toUpperCase(),
                    isAdult: true,
                    status: "active",
                    category: "premium"
                };
                return processed;
            } else {
                // Duplicated logic with slight variation
                var processed = {
                    fullName: data.name.toUpperCase(), 
                    isAdult: true,
                    status: "inactive",
                    category: "basic"
                };
                return processed;
            }
        } else {
            return null; // Should return consistent data structure
        }
    }
    return undefined; // Inconsistent return types
}

// Global variables (code smell)
var globalCounter = 0;
var globalData = [];

function incrementCounter() {
    globalCounter = globalCounter + 1; // Could use ++
    return globalCounter;
}

// Function with too many responsibilities
function handleUserRegistration(name, email, password, age, country, interests) {
    // No input validation
    // No error handling
    // Mixed concerns: validation, processing, and side effects
    
    var user = {
        name: name,
        email: email,
        password: password, // Plain text password storage
        age: age,
        country: country,
        interests: interests,
        id: Math.random() // Non-secure ID generation
    };
    
    globalData.push(user); // Direct global state mutation
    globalCounter++;
    
    console.log("User registered:", user); // Logging sensitive data
    
    // Synchronous operation that should be async
    saveToDatabase(user);
    sendWelcomeEmail(user.email);
    
    return user.id;
}

// Missing function implementations (will cause runtime errors)
function saveToDatabase(userData) {
    // Implementation missing
}

function sendWelcomeEmail(email) {
    // Implementation missing
}