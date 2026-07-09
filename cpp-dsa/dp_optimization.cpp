#include <iostream>
#include <vector>
#include <algorithm>
#include <climits>

using namespace std;

// Dynamic Programming to find the minimum penalty route (Route Optimization)
// Imagine a grid city where you can only move Right or Down.
// The grid contains "congestion penalties" (time delay).
int minCongestionRoute(vector<vector<int>>& grid) {
    int m = grid.size();
    int n = grid[0].size();
    
    vector<vector<int>> dp(m, vector<int>(n, 0));
    
    dp[0][0] = grid[0][0];
    
    // Initialize first column
    for (int i = 1; i < m; i++) {
        dp[i][0] = dp[i-1][0] + grid[i][0];
    }
    
    // Initialize first row
    for (int j = 1; j < n; j++) {
        dp[0][j] = dp[0][j-1] + grid[0][j];
    }
    
    // Fill the rest of the DP table
    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1]);
        }
    }
    
    return dp[m-1][n-1];
}

int main() {
    cout << "--- AI Smart Traffic System: DP Route Optimization ---\n\n";

    // Grid representing intersections. Value = Congestion Penalty (minutes)
    vector<vector<int>> cityGrid = {
        {1, 3, 1},
        {1, 5, 1},
        {4, 2, 1}
    };

    cout << "City Grid (Congestion Penalties):\n";
    for (const auto& row : cityGrid) {
        for (int val : row) {
            cout << val << " ";
        }
        cout << "\n";
    }

    int minPenalty = minCongestionRoute(cityGrid);
    
    cout << "\nMinimum total congestion penalty to cross city: " << minPenalty << " minutes.\n";

    return 0;
}
