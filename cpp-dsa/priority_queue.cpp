#include <iostream>
#include <queue>
#include <vector>

using namespace std;

// Structure to represent an Emergency Vehicle
struct EmergencyVehicle {
    string id;
    string type; // Ambulance, FireTruck, Police
    int priority; // Lower number means higher priority (e.g., 1 is Ambulance)

    EmergencyVehicle(string id, string type, int p) : id(id), type(type), priority(p) {}

    // Operator overloading for priority queue (min-heap based on priority)
    bool operator>(const EmergencyVehicle& other) const {
        return priority > other.priority;
    }
};

class PriorityTrafficController {
    priority_queue<EmergencyVehicle, vector<EmergencyVehicle>, greater<EmergencyVehicle>> pq;

public:
    void addEmergencyVehicle(string id, string type, int priority) {
        pq.push(EmergencyVehicle(id, type, priority));
        cout << "Added to priority queue: " << type << " (ID: " << id << ") with priority " << priority << "\n";
    }

    void processNextVehicle() {
        if (pq.empty()) {
            cout << "No emergency vehicles in queue.\n";
            return;
        }

        EmergencyVehicle next = pq.top();
        pq.pop();
        cout << "\n[SIGNAL OVERRIDE] Clearing route for: " << next.type << " (ID: " << next.id << ")\n";
    }
    
    void showQueue() {
        if (pq.empty()) {
            cout << "Queue is empty.\n";
            return;
        }
        cout << "Pending Emergency Vehicles: " << pq.size() << "\n";
    }
};

int main() {
    cout << "--- AI Smart Traffic System: Emergency Vehicle Priority (Heap) ---\n\n";
    
    PriorityTrafficController controller;

    // Simulate incoming emergency vehicles
    controller.addEmergencyVehicle("POL-01", "Police", 2);
    controller.addEmergencyVehicle("AMB-99", "Ambulance", 1);
    controller.addEmergencyVehicle("FIR-45", "FireTruck", 1);
    
    controller.showQueue();

    // Process highest priority first
    controller.processNextVehicle(); // Should process Ambulance or FireTruck (Priority 1)
    controller.processNextVehicle(); // Should process the other Priority 1
    controller.processNextVehicle(); // Should process Police (Priority 2)
    controller.processNextVehicle(); // Empty

    return 0;
}
