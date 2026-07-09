#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

struct TrafficReport {
    string roadName;
    int vehicleCount;

    TrafficReport(string name, int count) : roadName(name), vehicleCount(count) {}
};

// Comparator function to sort reports descending by vehicle count
bool compareReports(const TrafficReport& a, const TrafficReport& b) {
    return a.vehicleCount > b.vehicleCount; // Descending order
}

int main() {
    cout << "--- AI Smart Traffic System: Sorting Traffic Reports ---\n\n";

    vector<TrafficReport> reports = {
        TrafficReport("Highway 1", 4500),
        TrafficReport("Broadway", 1200),
        TrafficReport("Main St", 3800),
        TrafficReport("5th Ave", 2900)
    };

    cout << "Before Sorting (Unordered):\n";
    for (const auto& r : reports) {
        cout << r.roadName << ": " << r.vehicleCount << " vehicles\n";
    }

    // Sort using custom comparator (O(N log N) using std::sort which is IntroSort)
    sort(reports.begin(), reports.end(), compareReports);

    cout << "\nAfter Sorting (Most Congested First):\n";
    for (const auto& r : reports) {
        cout << r.roadName << ": " << r.vehicleCount << " vehicles\n";
    }

    return 0;
}
