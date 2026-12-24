"""量子密钥讲义复算。运行时加 --report 可输出科研项目的 CSV 数据。"""
import argparse
import csv
import sys
from fractions import Fraction
from itertools import combinations
from math import comb, exp, floor, log, log2, sqrt


def sift(alice_bases, bob_bases, alice_bits, bob_bits):
    if len({len(row) for row in (alice_bases, bob_bases, alice_bits, bob_bits)}) != 1:
        raise ValueError("四行收发记录必须等长")
    return [(i, a, b) for i, (x, y, a, b) in
            enumerate(zip(alice_bases, bob_bases, alice_bits, bob_bits), start=1)
            if x == y]


def binary_entropy(p):
    if not 0 <= p <= 1:
        raise ValueError("概率须在 [0,1] 内")
    if p in (0, 1):
        return 0.0
    return -p * log2(p) - (1 - p) * log2(1 - p)


def decoy_lower_bound(mu, nu, gain_mu, gain_nu, vacuum):
    """真空 + 弱诱骗、无限样本的单光子产额下界。"""
    if not 0 < nu < mu:
        raise ValueError("强度须满足 0 < nu < mu")
    ratio = (nu / mu) ** 2
    diff = exp(nu) * gain_nu - ratio * exp(mu) * gain_mu - (1 - ratio) * vacuum
    return max(0.0, mu * diff / (mu * nu - nu * nu))


def finite_key(n, k, errors, exponent=40):
    """复算 arXiv:1103.4130 补充材料 S3、S4 的一组固定参数。"""
    if not all(isinstance(v, int) for v in (n, k, errors, exponent)):
        raise ValueError("样本计数和指数必须是整数")
    if n <= 0 or k <= 0 or not 0 <= errors <= k or exponent <= 0:
        raise ValueError("需要正的成钥数、测试数和指数，错误数不能超过测试数")
    tolerance = Fraction(1, 200)
    passed = Fraction(errors, k) <= tolerance
    margin = sqrt((n + k) / (n * k) * (k + 1) / k * exponent * log(2))
    phase = min(0.5, float(tolerance) + margin)
    bound = n * (1 - binary_entropy(phase))
    verification = log2(2 / 2**-31)
    extraction = 2 * log2(1 / (2 * 2**-41))
    length = max(0, floor(bound - 120 - verification - extraction)) if passed else 0
    return {
        "n": n, "k": k, "errors": errors, "b": exponent, "passed": passed,
        "mu": margin, "entropy_bound": bound if passed else None,
        "length": length, "net": length - 64,
    }


def research_data(exponent=40):
    """两个设计使用同一测试误码率 1/400，长度与净增均按单轮计算。"""
    for design in ("fixed_n", "fixed_total"):
        for k in (400, 800, 1200, 1600, 2000, 2400, 2800, 3200, 3600):
            n = 2100 if design == "fixed_n" else 4100 - k
            yield {"design": design, **finite_key(n, k, k // 400, exponent)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report", action="store_true", help="将两组实验以 CSV 写到标准输出")
    parser.add_argument("--exponent", type=int, choices=(30, 40, 50), default=40, help="CSV 实验的参数 b")
    args = parser.parse_args()
    if args.report:
        data = list(research_data(args.exponent))
        writer = csv.DictWriter(sys.stdout, fieldnames=data[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows(data)
        return

    rounds = sift("ZXZXXZZX", "ZZZXZZXX", "01101001", "00110011")
    sample_positions = {3, 4}
    sample = [(a, b) for i, a, b in rounds if i in sample_positions]
    remainder = [(a, b) for i, a, b in rounds if i not in sample_positions]
    assert [i for i, _, _ in rounds] == [1, 3, 4, 6, 8]
    qber = Fraction(sum(a != b for a, b in sample), len(sample))
    assert qber == Fraction(1, 2)
    assert "".join(a for a, _ in remainder) == "".join(b for _, b in remainder) == "001"
    print("QD-01  sifted positions: 1,3,4,6,8; sample QBER:", qber)

    # 两个错误的位置固定为 1、2；把 120 种抽样逐一检查。
    clean = sum(not {1, 2}.intersection(draw) for draw in combinations(range(1, 11), 3))
    miss = Fraction(clean, comb(10, 3))
    assert miss == Fraction(7, 15)
    block = finite_key(2100, 2000, 8)
    assert (floor(block["entropy_bound"]), block["length"], block["net"]) == (720, 488, 424)
    print("QD-02  clean sample:", miss, "; output / net:", block["length"], block["net"])

    fraction = max(0.0, 1 - 2 * binary_entropy(0.05))
    per_second = 1_000_000 * 0.1 * 0.25 * fraction
    assert round(fraction, 4) == 0.4272 and round(per_second) == 10680
    assert 1 - 2 * binary_entropy(0.12) < 0
    print(f"QD-03  secret bits per key-basis bit: {fraction:.4f}; per second: {per_second:.0f}")

    assert finite_key(2100, 1000, 4)["length"] == 321
    assert finite_key(2100, 2000, 10)["passed"]
    assert finite_key(2100, 2000, 11)["net"] == -64
    assert finite_key(2100, 100, 0)["length"] == 0
    print(f"QF-01  margin: {block['mu']:.9f}; entropy bound: {block['entropy_bound']:.6f}")
    relative_rate = 0.117 / (1 - 2 * binary_entropy(0.01))
    print(f"Table II  n=10000, Q=1%, r=11.7%: relative rate {relative_rate:.4%}")
    for name in ("fixed_n", "fixed_total"):
        rows = [row for row in research_data() if row["design"] == name]
        best = max(rows, key=lambda row: row["net"])
        print(f"{name}  best tested k={best['k']}, net={best['net']}")

    mu, nu, eta = 0.5, 0.1, 0.1
    gain_mu, gain_nu = 1 - exp(-eta * mu), 1 - exp(-eta * nu)
    lower = decoy_lower_bound(mu, nu, gain_mu, gain_nu, 0.0)
    assert 0 < lower <= eta and round(lower, 5) == 0.09725
    for x, expected in [(mu, 0.0902), (nu, 0.0047)]:
        assert round(1 - exp(-x) * (1 + x), 4) == expected
    print(f"QD-04  single-photon yield: bound {lower:.5f}, model {eta:.2f}")
    for km in (50, 100):
        detection = 0.5 * 10**(-0.2 * km / 10)
        print(f"QN-01  {km} km, {1_000_000 * (1 - exp(-0.5 * detection)):.0f} clicks/s")


if __name__ == "__main__":
    main()
