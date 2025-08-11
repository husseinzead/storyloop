// =================================================================================
//  Project: Ultimate Mobile Repair Management Web App
//  Author: Jules
//  Description: Handles all localStorage CRUD (Create, Read, Update, Delete) operations.
// =================================================================================

class Store {
    // --- Generic getter for any item in localStorage ---
    static get(key) {
        let items;
        if (localStorage.getItem(key) === null) {
            items = [];
        } else {
            items = JSON.parse(localStorage.getItem(key));
        }
        return items;
    }

    // --- Generic setter for any item in localStorage ---
    static set(key, items) {
        localStorage.setItem(key, JSON.stringify(items));
    }

    // --- Customer Methods ---
    static getCustomers() {
        return Store.get('customers');
    }

    static addCustomer(customer) {
        const customers = Store.getCustomers();
        // Simple unique ID generation
        customer.id = new Date().getTime().toString();
        customers.push(customer);
        Store.set('customers', customers);
        // TODO: API Integration: POST to /api/customers
        return customer;
    }

    static updateCustomer(updatedCustomer) {
        let customers = Store.getCustomers();
        customers = customers.map(customer => customer.id === updatedCustomer.id ? updatedCustomer : customer);
        Store.set('customers', customers);
        // TODO: API Integration: PUT /api/customers/{id}
    }

    static deleteCustomer(id) {
        let customers = Store.getCustomers();
        customers = customers.filter(customer => customer.id !== id);
        Store.set('customers', customers);
        // TODO: API Integration: DELETE /api/customers/{id}
    }

    static getCustomerById(id) {
        const customers = Store.getCustomers();
        return customers.find(customer => customer.id === id);
    }

    // --- Debt Methods ---
    static getDebts() {
        return Store.get('debts');
    }

    static addDebt(debt) {
        const debts = Store.getDebts();
        debt.id = new Date().getTime().toString();
        debts.push(debt);
        Store.set('debts', debts);
        // TODO: API Integration: POST to /api/debts
    }

     static updateDebt(updatedDebt) {
        let debts = Store.getDebts();
        debts = debts.map(debt => debt.id === updatedDebt.id ? updatedDebt : debt);
        Store.set('debts', debts);
        // TODO: API Integration: PUT /api/debts/{id}
    }

     static deleteDebt(id) {
        let debts = Store.getDebts();
        debts = debts.filter(debt => debt.id !== id);
        Store.set('debts', debts);
        // TODO: API Integration: DELETE /api/debts/{id}
    }

    // --- Fault Methods ---
    static getFaults() {
        return Store.get('faults');
    }

    static addFault(fault) {
        const faults = Store.getFaults();
        fault.id = new Date().getTime().toString();
        faults.push(fault);
        Store.set('faults', faults);
        // TODO: API Integration: POST to /api/faults
    }

    static updateFault(updatedFault) {
        let faults = Store.getFaults();
        faults = faults.map(fault => fault.id === updatedFault.id ? updatedFault : fault);
        Store.set('faults', faults);
        // TODO: API Integration: PUT /api/faults/{id}
    }

    static deleteFault(id) {
        let faults = Store.getFaults();
        faults = faults.filter(fault => fault.id !== id);
        Store.set('faults', faults);
        // TODO: API Integration: DELETE /api/faults/{id}
    }
}
