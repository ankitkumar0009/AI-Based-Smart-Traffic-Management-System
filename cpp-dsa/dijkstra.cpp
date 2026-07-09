#include <iostream>
#include <vector>
#include <queue>
#include <climits>

using namespace std;

typedef pair<int, int> iPair;

class TrafficNetwork {
    int V; // Number of intersections
    vector<vector<iPair>> adj; // Adjacency list representation: {destination, weight (distance/time)}

public:
    TrafficNetwork(int V) {
        this->V = V;
        adj.resize(V);
    }

    void addRoad(int u, int v, int w) {
        adj[u].push_back(make_pair(v, w));
        adj[v].push_back(make_pair(u, w)); // Undirected graph
    }

    // Dijkstra's Algorithm for Shortest Path
    void findShortestRoute(int src, int dest) {
        priority_queue<iPair, vector<iPair>, greater<iPair>> pq;
        vector<int> dist(V, INT_MAX);
        vector<int> parent(V, -1);

        pq.push(make_pair(0, src));
        dist[src] = 0;

        while (!pq.empty()) {
            int u = pq.top().second;
            pq.pop();

            if (u == dest) break; // Reached destination

            for (auto x : adj[u]) {
                int v = x.first;
                int weight = x.second;

                if (dist[v] > dist[u] + weight) {
                    dist[v] = dist[u] + weight;
                    pq.push(make_pair(dist[v], v));
                    parent[v] = u;
                }
            }
        }

        // Print shortest path
        cout << "Shortest Route from " << src << " to " << dest << ": ";
        if (dist[dest] == INT_MAX) {
            cout << "No route found.\n";
            return;
        }
        
        vector<int> path;
        for (int v = dest; v != -1; v = parent[v])
            path.push_back(v);

        for (int i = path.size() - 1; i >= 0; i--) {
            cout << path[i] << (i == 0 ? "" : " -> ");
        }
        cout << "\nTotal Distance/Time: " << dist[dest] << "\n";
    }
};

int main() {
    cout << "--- AI Smart Traffic System: Shortest Route Finding ---\n";
    TrafficNetwork network(9);

    network.addRoad(0, 1, 4);
    network.addRoad(0, 7, 8);
    network.addRoad(1, 2, 8);
    network.addRoad(1, 7, 11);
    network.addRoad(2, 3, 7);
    network.addRoad(2, 8, 2);
    network.addRoad(2, 5, 4);
    network.addRoad(3, 4, 9);
    network.addRoad(3, 5, 14);
    network.addRoad(4, 5, 10);
    network.addRoad(5, 6, 2);
    network.addRoad(6, 7, 1);
    network.addRoad(6, 8, 6);
    network.addRoad(7, 8, 7);

    network.findShortestRoute(0, 4); // Find shortest path from intersection 0 to 4

    return 0;
}
