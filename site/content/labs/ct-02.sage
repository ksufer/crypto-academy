# CT-02: run with: sage ct-02.sage
# All inputs are explicit. Record the version printed by "sage --version".
R = Zmod(8)
F = GF(7)

integer_product = ZZ(2) * ZZ(4)
residue_product = R(2) * R(4)
field_product = F(2) * F(4)
print("2*4 in ZZ, Zmod(8), GF(7):", integer_product, residue_product, field_product)
assert (integer_product == 8 and residue_product == R(0) and field_product == F(1))
assert R(2) != R(0) and R(4) != R(0)

A = matrix(F, [[2, 1], [1, 3]])
b = vector(F, [0, 4])
x = A.solve_right(b)
print("det(A):", A.det())
print("solution:", x)
print("A*x:", A * x)
assert A.base_ring() == F and A.det() == F(5)
assert x == vector(F, [2, 3]) and A * x == b

changed_b = vector(F, [1, 0])
changed_x = A.solve_right(changed_b)
print("changed solution:", changed_x)
assert changed_x == vector(F, [2, 4]) and A * changed_x == changed_b

# The same integer coefficients define a different system over GF(5).
F5 = GF(5)
B = matrix(F5, [[2, 1], [1, 3]])
c = vector(F5, [0, 4])
assert B.det() == F5(0)
assert B.row(1) == F5(3) * B.row(0) and c[1] != F5(3) * c[0]
print("GF(5): inconsistent rows")
