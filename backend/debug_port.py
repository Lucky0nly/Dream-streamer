import socket
import sys

host = "localhost"
port = 5432

print(f"Checking {host}:{port}...")
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.settimeout(5)
try:
    result = s.connect_ex((host, port))
    if result == 0:
        print("Port is OPEN")
        sys.exit(0)
    else:
        print(f"Port is CLOSED (code: {result})")
        sys.exit(1)
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
finally:
    s.close()
