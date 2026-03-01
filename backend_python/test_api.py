import requests

try:
    res = requests.post("http://127.0.0.1:8000/api/auth/register", json={"username":"testuser2", "password":"testpassword2"})
    print("Reg:", res.status_code, res.text)
    
    res = requests.post("http://127.0.0.1:8000/api/auth/login", json={"username":"testuser2", "password":"testpassword2"})
    print("Login:", res.status_code, res.text)
except Exception as e:
    print("Error:", e)
