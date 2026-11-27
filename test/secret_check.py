# Пересчитывает секрет сопряжения по эталонной формуле (как в androidtvremote2) и сверяет с JS.
import json, hashlib, sys
from cryptography import x509
from cryptography.hazmat.primitives.asymmetric import rsa

v = json.load(open(sys.argv[1]))

def params(pem):
    cert = x509.load_pem_x509_certificate(pem.encode())
    pn = cert.public_key().public_numbers()
    return pn.n, pn.e

def to_bytes(x):
    return x.to_bytes((x.bit_length() + 7) // 8, "big")

cn, ce = params(v["client"])
sn, se = params(v["server"])
h = hashlib.sha256()
for part in (cn, ce, sn, se):
    h.update(to_bytes(part))
h.update(bytes.fromhex(v["pin"][2:]))
expected = h.hexdigest()
assert expected == v["secret"], (expected, v["secret"])
print("ok python reference matches JS secret")
