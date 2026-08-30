/**
 * Resilient In-Memory Database Store for ThermoRoute Backend.
 * Ensures the platform operates smoothly in Demo Mode or when MongoDB Atlas/local is not connected.
 */

class InMemoryStore {
  constructor() {
    this.collections = {
      users: [],
      vehicles: [],
      foodProducts: [],
      thermalZones: [],
      deliveries: [],
      sensorReadings: [],
      alerts: []
    };
    this.isUsingFallback = true;
  }

  get(collectionName) {
    if (!this.collections[collectionName]) {
      this.collections[collectionName] = [];
    }
    return this.collections[collectionName];
  }

  find(collectionName, query = {}) {
    const list = this.get(collectionName);
    return list.filter(item => {
      for (const key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  findOne(collectionName, query = {}) {
    const results = this.find(collectionName, query);
    return results.length > 0 ? { ...results[0] } : null;
  }

  findById(collectionName, id, idField = 'id') {
    const list = this.get(collectionName);
    return list.find(item => item[idField] === id || item._id === id || item.deliveryId === id || item.vehicleId === id || item.foodId === id || item.alertId === id) || null;
  }

  insert(collectionName, doc) {
    const list = this.get(collectionName);
    const newDoc = {
      _id: doc._id || 'doc_' + Math.random().toString(36).substr(2, 9),
      ...doc,
      createdAt: doc.createdAt || new Date()
    };
    list.push(newDoc);
    return { ...newDoc };
  }

  update(collectionName, query, updateData) {
    const list = this.get(collectionName);
    let updatedCount = 0;
    list.forEach(item => {
      let match = true;
      for (const key in query) {
        if (item[key] !== query[key]) {
          match = false;
          break;
        }
      }
      if (match) {
        Object.assign(item, updateData);
        updatedCount++;
      }
    });
    return updatedCount;
  }

  delete(collectionName, query) {
    const list = this.get(collectionName);
    const initialLen = list.length;
    this.collections[collectionName] = list.filter(item => {
      for (const key in query) {
        if (item[key] === query[key]) return false;
      }
      return true;
    });
    return initialLen - this.collections[collectionName].length;
  }

  clear(collectionName) {
    if (collectionName) {
      this.collections[collectionName] = [];
    } else {
      for (const key in this.collections) {
        this.collections[key] = [];
      }
    }
  }
}

const memoryStore = new InMemoryStore();

module.exports = memoryStore;
