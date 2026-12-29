// Optional independent coordinate arithmetic, no file/sequence parsing.
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <utility>
#include <vector>
int main() {
    std::int64_t length;
    std::size_t n;
    if (!(std::cin >> length >> n) || length < 1 || n > 1000000) return 2;
    std::vector<std::pair<std::int64_t,std::int64_t>> intervals;
    intervals.reserve(n);
    for (std::size_t i=0;i<n;++i) {
        std::int64_t a,b;
        if (!(std::cin >> a >> b) || a < 0 || a >= b || b > length) return 2;
        intervals.emplace_back(a,b);
    }
    std::sort(intervals.begin(),intervals.end());
    std::int64_t sum=0,start=0,end=0;
    for (const auto& [a,b]:intervals) {
        if (a>end) { sum+=end-start;start=a;end=b; }
        else end=std::max(end,b);
    }
    sum+=end-start;
    std::cout << sum << '\n';
}
