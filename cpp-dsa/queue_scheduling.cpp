#include <iostream>
#include <queue>
#include <string>

using namespace std;

struct TrafficSignal {
    int id;
    string location;
    int greenDuration;

    TrafficSignal(int i, string loc, int duration) : id(i), location(loc), greenDuration(duration) {}
};

class SignalScheduler {
    queue<TrafficSignal> signalQueue;

public:
    void addSignal(int id, string location, int greenDuration) {
        signalQueue.push(TrafficSignal(id, location, greenDuration));
        cout << "Added Signal ID " << id << " (" << location << ") to schedule.\n";
    }

    void runCycle() {
        if (signalQueue.empty()) {
            cout << "No signals to schedule.\n";
            return;
        }

        TrafficSignal current = signalQueue.front();
        signalQueue.pop();

        cout << "\n[SIGNAL ACTIVE] Signal " << current.id << " at " << current.location 
             << " is GREEN for " << current.greenDuration << " seconds.\n";
        
        // After being active, put it back at the end of the queue for Round-Robin scheduling
        signalQueue.push(current);
    }
};

int main() {
    cout << "--- AI Smart Traffic System: Signal Scheduling (Queue) ---\n\n";
    
    SignalScheduler scheduler;

    scheduler.addSignal(1, "Main St & 1st Ave", 45);
    scheduler.addSignal(2, "Broadway & 5th Ave", 30);
    scheduler.addSignal(3, "Highway 1 Exit", 60);

    cout << "\n--- Starting Signal Cycle ---\n";
    // Run a few cycles
    scheduler.runCycle();
    scheduler.runCycle();
    scheduler.runCycle();
    
    // Cycle repeats
    scheduler.runCycle(); 

    return 0;
}
