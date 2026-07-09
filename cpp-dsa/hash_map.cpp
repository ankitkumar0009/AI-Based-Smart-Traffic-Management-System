#include <iostream>
#include <unordered_map>
#include <string>

using namespace std;

struct VehicleRecord {
    string ownerName;
    string type;
    bool hasPendingFines;

    VehicleRecord() {}
    VehicleRecord(string owner, string type, bool fines) : ownerName(owner), type(type), hasPendingFines(fines) {}
};

class VehicleDatabase {
    unordered_map<string, VehicleRecord> db;

public:
    void registerVehicle(string licensePlate, string owner, string type, bool fines) {
        db[licensePlate] = VehicleRecord(owner, type, fines);
        cout << "Registered vehicle: " << licensePlate << "\n";
    }

    void searchVehicle(string licensePlate) {
        cout << "\nSearching for " << licensePlate << "...\n";
        if (db.find(licensePlate) != db.end()) {
            VehicleRecord record = db[licensePlate];
            cout << "Found! Owner: " << record.ownerName 
                 << ", Type: " << record.type 
                 << ", Pending Fines: " << (record.hasPendingFines ? "Yes" : "No") << "\n";
        } else {
            cout << "Vehicle not found in database.\n";
        }
    }
};

int main() {
    cout << "--- AI Smart Traffic System: Vehicle Search (Hash Map) ---\n\n";

    VehicleDatabase vdb;

    vdb.registerVehicle("ABC-1234", "John Doe", "Sedan", false);
    vdb.registerVehicle("XYZ-9999", "Alice Smith", "SUV", true);
    vdb.registerVehicle("QWE-4321", "Bob Johnson", "Truck", false);

    vdb.searchVehicle("XYZ-9999");
    vdb.searchVehicle("LLL-0000"); // Not found

    return 0;
}
