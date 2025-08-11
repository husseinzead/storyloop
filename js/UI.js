// =================================================================================
//  Project: Ultimate Mobile Repair Management Web App
//  Author: Jules
//  Description: Handles all UI updates and DOM manipulations.
// =================================================================================

class UI {
    // ============================================================================
    //  Customer UI Methods
    // ============================================================================

    static displayCustomers() {
        const customers = Store.getCustomers();
        customers.forEach((customer) => UI.addCustomerToList(customer));
    }

    static addCustomerToList(customer) {
        const list = document.querySelector('#customer-list');

        const row = document.createElement('tr');
        row.setAttribute('data-id', customer.id);

        row.innerHTML = `
            <td>${customer.name}</td>
            <td>${customer.phone}</td>
            <td>${customer.address}</td>
            <td>
                <button class="btn btn-warning btn-sm edit">تعديل</button>
                <button class="btn btn-danger btn-sm delete">حذف</button>
            </td>
        `;

        list.appendChild(row);
    }

    // ============================================================================
    //  Debt UI Methods
    // ============================================================================

    static displayDebts() {
        const debts = Store.getDebts();
        debts.forEach((debt) => UI.addDebtToList(debt));
    }

    static addDebtToList(debt) {
        const list = document.querySelector('#debt-list');
        const row = document.createElement('tr');
        row.setAttribute('data-id', debt.id);

        // Get customer name from ID
        const customer = Store.getCustomerById(debt.customerId);
        const customerName = customer ? customer.name : 'عميل محذوف';

        row.innerHTML = `
            <td>${customerName}</td>
            <td>${debt.amount}</td>
            <td>${debt.description}</td>
            <td>
                <button class="btn btn-warning btn-sm edit">تعديل</button>
                <button class="btn btn-danger btn-sm delete">حذف</button>
            </td>
        `;
        list.appendChild(row);
    }

    static updateCustomerInList(customer) {
        const row = document.querySelector(`#customer-list tr[data-id="${customer.id}"]`);
        if (row) {
            row.innerHTML = `
                <td>${customer.name}</td>
                <td>${customer.phone}</td>
                <td>${customer.address}</td>
                <td>
                    <button class="btn btn-warning btn-sm edit">تعديل</button>
                    <button class="btn btn-danger btn-sm delete">حذف</button>
                </td>
            `;
        }
    }

    static updateDebtInList(debt) {
        const row = document.querySelector(`#debt-list tr[data-id="${debt.id}"]`);
        if (row) {
            const customer = Store.getCustomerById(debt.customerId);
            const customerName = customer ? customer.name : 'عميل محذوف';
            row.innerHTML = `
                <td>${customerName}</td>
                <td>${debt.amount}</td>
                <td>${debt.description}</td>
                <td>
                    <button class="btn btn-warning btn-sm edit">تعديل</button>
                    <button class="btn btn-danger btn-sm delete">حذف</button>
                </td>
            `;
        }
    }

     static updateFaultInList(fault) {
        const row = document.querySelector(`#fault-list tr[data-id="${fault.id}"]`);
        if (row) {
            const customer = Store.getCustomerById(fault.customerId);
            const customerName = customer ? customer.name : 'عميل محذوف';
            row.innerHTML = `
                <td>${customerName}</td>
                <td>${fault.deviceType}</td>
                <td>${fault.description}</td>
                <td>
                    <button class="btn btn-warning btn-sm edit">تعديل</button>
                    <button class="btn btn-danger btn-sm delete">حذف</button>
                </td>
            `;
        }
    }

    // ============================================================================
    //  Fault UI Methods
    // ============================================================================

    static displayFaults() {
        const faults = Store.getFaults();
        faults.forEach((fault) => UI.addFaultToList(fault));
    }

    static addFaultToList(fault) {
        const list = document.querySelector('#fault-list');
        const row = document.createElement('tr');
        row.setAttribute('data-id', fault.id);

        const customer = Store.getCustomerById(fault.customerId);
        const customerName = customer ? customer.name : 'عميل محذوف';

        row.innerHTML = `
            <td>${customerName}</td>
            <td>${fault.deviceType}</td>
            <td>${fault.description}</td>
            <td>
                <button class="btn btn-warning btn-sm edit">تعديل</button>
                <button class="btn btn-danger btn-sm delete">حذف</button>
            </td>
        `;
        list.appendChild(row);
    }

    // --- Analytics Methods ---
    static faultsChartInstance = null;

    static renderFaultsChart() {
        const faults = Store.getFaults();

        // Process data: count faults by device type
        const deviceCounts = faults.reduce((acc, fault) => {
            acc[fault.deviceType] = (acc[fault.deviceType] || 0) + 1;
            return acc;
        }, {});

        const labels = Object.keys(deviceCounts);
        const data = Object.values(deviceCounts);

        const ctx = document.getElementById('faultsChart').getContext('2d');

        // Destroy previous chart instance if it exists
        if (this.faultsChartInstance) {
            this.faultsChartInstance.destroy();
        }

        this.faultsChartInstance = new Chart(ctx, {
            type: 'bar', // or 'pie', 'doughnut'
            data: {
                labels: labels,
                datasets: [{
                    label: 'عدد الأعطال حسب نوع الجهاز',
                    data: data,
                    backgroundColor: 'rgba(0, 123, 255, 0.5)',
                    borderColor: 'rgba(0, 123, 255, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'إحصائيات الأعطال'
                    }
                }
            }
        });
    }


    // ============================================================================
    //  Shared/Utility UI Methods
    // ============================================================================

    static populateCustomerSelect(selectId) {
        const select = document.getElementById(selectId);
        // Clear existing options except the first one
        while (select.options.length > 1) {
            select.remove(1);
        }
        const customers = Store.getCustomers();
        customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = `${customer.name} (${customer.phone})`;
            select.appendChild(option);
        });
    }

    static showAlert(message, className, duration = 3000) {
        const div = document.createElement('div');
        div.className = `alert ${className}`;
        div.appendChild(document.createTextNode(message));

        const container = document.querySelector('main');
        const firstSection = document.querySelector('.tab-content.active');

        // Style the alert
        div.style.position = 'fixed';
        div.style.top = '20px';
        div.style.right = '20px';
        div.style.padding = '1rem 2rem';
        div.style.backgroundColor = className === 'success' ? 'var(--success-color)' : 'var(--danger-color)';
        div.style.color = 'white';
        div.style.borderRadius = 'var(--border-radius)';
        div.style.boxShadow = 'var(--box-shadow)';
        div.style.zIndex = '1000';
        div.style.transition = 'opacity 0.5s ease';

        document.body.appendChild(div);

        // Vanish after 'duration'
        setTimeout(() => {
            div.style.opacity = '0';
            setTimeout(() => div.remove(), 500);
        }, duration);
    }

    static clearFields(formId) {
        document.getElementById(formId).reset();
    }
}
