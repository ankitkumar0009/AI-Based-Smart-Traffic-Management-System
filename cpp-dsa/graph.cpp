#include <iostream>
#include <vector>
#include <queue>
#include <stack>

using namespace std;

// Class representing the Road Network using Adjacency List
class TrafficGraph {
    int V; // Number of intersections
    vector<vector<int>> adj;

public:
    TrafficGraph(int V) {
        this->V = V;
        adj.resize(V);
    }

    // Add a road between two intersections
    void addRoad(int u, int v) {
        adj[u].push_back(v);
        adj[v].push_back(u); // Assuming two-way roads for simplicity
    }

    // Breadth First Search (BFS) to find shortest path in terms of number of roads
    void BFS(int startNode) {
        vector<bool> visited(V, false);
        queue<int> q;

        visited[startNode] = true;
        q.push(startNode);

        cout << "BFS Traversal (Traffic Flow Analysis): ";

        while (!q.empty()) {
            int current = q.front();
            cout << current << " ";
            q.pop();

            for (int neighbor : adj[current]) {
                if (!visited[neighbor]) {
                    visited[neighbor] = true;
                    q.push(neighbor);
                }
            }
        }
        cout << endl;
    }

    // Depth First Search (DFS) for deep route exploration
    void DFSUtil(int v, vector<bool>& visited) {
        visited[v] = true;
        cout << v << " ";

        for (int neighbor : adj[v]) {
            if (!visited[neighbor]) {
                DFSUtil(neighbor, visited);
            }
        }
    }

    void DFS(int startNode) {
        vector<bool> visited(V, false);
        cout << "DFS Traversal (Deep Route Exploration): ";
        DFSUtil(startNode, visited);
        cout << endl;
    }
};

int main() {
    cout << "--- AI Smart Traffic System: Road Network Graph ---\n";
    TrafficGraph g(6); // 6 intersections (0 to 5)

    g.addRoad(0, 1);
    g.addRoad(0, 2);
    g.addRoad(1, 3);
    g.addRoad(2, 4);
    g.addRoad(3, 4);
    g.addRoad(4, 5);

    g.BFS(0); // Useful for broadcasting emergency alerts
    g.DFS(0); // Useful for finding alternative routes

    return 0;
}
