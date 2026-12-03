import urllib.request, urllib.parse, json


def post(url, data):
    data = urllib.parse.urlencode(data).encode()
    req = urllib.request.Request(url, data=data, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            print('POST', url, '->', resp.status)
            print(resp.read().decode())
    except Exception as e:
        print('POST ERR', url, e)


def get(url):
    req = urllib.request.Request(url, method='GET')
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            print('GET', url, '->', resp.status)
            print(resp.read().decode())
    except Exception as e:
        print('GET ERR', url, e)


if __name__ == '__main__':
    base = 'http://127.0.0.1:8000'
    post(base + '/api/auth/token/', {'email': 'admin@example.com', 'password': 'AdminPass123!'})
    get(base + '/api/users/me/')
