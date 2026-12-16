import csv


def jadwal_iteratif(n):
    hasil = 1
    for i in range(1, n + 1):
        hasil = hasil * i
    return hasil


def jadwal_rekursif(n):
    if n == 0:
        return 1
    return jadwal_rekursif(n - 1) * n


with open("StudentsPerformance.csv", newline="") as berkas:
    kolom = csv.DictReader(berkas).fieldnames

mata_kuliah = [k for k in kolom if k.endswith("score")]
n = len(mata_kuliah)

print("n =", n)                          # n = 3
print("Iteratif:", jadwal_iteratif(n))   # Iteratif: 6
print("Rekursif:", jadwal_rekursif(n))   # Rekursif: 6
