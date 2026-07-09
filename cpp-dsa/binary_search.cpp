#include <iostream>
#include <vector>
#include <algorithm>
#include <string>

using namespace std;

// Assuming list is sorted for Binary Search
int binarySearchVehicle(const vector<string>& sortedPlates, string target) {
    int left = 0;
    int right = sortedPlates.size() - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;

        if (sortedPlates[mid] == target)
            return mid;

        if (sortedPlates[mid] < target)
            left = mid + 1;
        else
            right = mid - 1;
    }

    return -1; // Not found
}

int main() {
    cout << "--- AI Smart Traffic System: Fast Lookup (Binary Search) ---\n\n";

    // Sorted array of license plates (required for Binary Search)
    vector<string> plates = {
        "ABC-1111", "DEF-2222", "GHI-3333", "JKL-4444", 
        "MNO-5555", "PQR-6666", "STU-7777", "VWX-8888"
    };

    string target = "MNO-5555";
    cout << "Searching for: " << target << "\n";
    
    int result = binarySearchVehicle(plates, target);
    
    if (result != -1) {
        cout << "Vehicle found at index: " << result << "\n";
    } else {
        cout << "Vehicle not found.\n";
    }

    return 0;
}
