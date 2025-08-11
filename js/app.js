// =================================================================================
//  Project: Ultimate Mobile Repair Management Web App
//  Author: Jules
//  Description: Main application logic, event handling, and initialization.
// =================================================================================

// =================================================================================
//  Helper Functions
// =================================================================================

const downloadFile = (content, fileName, mimeType) => {
    const a = document.createElement('a');
    const blob = new Blob([content], { type: mimeType });
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
};

const exportToCsv = (data, fileName) => {
    if (!data || data.length === 0) {
        UI.showAlert('لا توجد بيانات للتصدير', 'danger');
        return;
    }
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    data.forEach(item => {
        const values = headers.map(header => {
            const escaped = ('' + item[header]).replace(/"/g, '""');
            return `"${escaped}"`;
        });
        csvRows.push(values.join(','));
    });
    downloadFile(csvRows.join('\n'), fileName, 'text/csv');
};

const exportToJson = (data, fileName) => {
    if (!data || data.length === 0) {
        UI.showAlert('لا توجد بيانات للتصدير', 'danger');
        return;
    }
    const jsonString = JSON.stringify(data, null, 2);
    downloadFile(jsonString, fileName, 'application/json');
};

const addSearchFunctionality = (inputId, tableBodyId) => {
    const searchInput = document.getElementById(inputId);
    if (!searchInput) return;
    const tableBody = document.getElementById(tableBodyId);
    const tableRows = tableBody.getElementsByTagName('tr');

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        Array.from(tableRows).forEach(row => {
            const rowText = row.textContent.toLowerCase();
            if (rowText.includes(searchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });
};


// =================================================================================
//  Main App Logic
// =================================================================================

document.addEventListener('DOMContentLoaded', () => {
    // --- App Initialization & Event Listeners ---
    const navButtons = document.querySelectorAll('nav button');
    const tabContents = document.querySelectorAll('.tab-content');

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Deactivate all buttons and hide all content
            navButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Activate the clicked button
            button.classList.add('active');

            // Show the corresponding content
            const tabId = button.getAttribute('data-tab');
            const activeTabContent = document.getElementById(tabId);
            if (activeTabContent) {
                activeTabContent.classList.add('active');
            }

            // If analytics tab is clicked, render the chart
            if (tabId === 'analytics') {
                UI.renderFaultsChart();
            }
        });
    });

    // --- Initialize the app ---
    // Display initial data on load
    UI.displayCustomers();

    // --- Event: Add a Customer ---
    document.querySelector('#customer-form').addEventListener('submit', (e) => {
        // Prevent actual submit
        e.preventDefault();

        // Get form values
        const name = document.querySelector('#customer-name').value.trim();
        const phone = document.querySelector('#customer-phone').value.trim();
        const address = document.querySelector('#customer-address').value.trim();

        // Validate
        if (name === '' || phone === '') {
            UI.showAlert('يرجى ملء حقلي الاسم ورقم الهاتف', 'danger');
        } else {
            // Instantiate customer
            const customer = { name, phone, address };

            // Add Customer to Store
            const newCustomer = Store.addCustomer(customer);

            // Add Customer to UI
            UI.addCustomerToList(newCustomer);

            // Show success message
            UI.showAlert('تمت إضافة العميل بنجاح', 'success');

            // Clear fields
            UI.clearFields('customer-form');
        }
    });

    // --- Initialize Debt Section ---
    UI.populateCustomerSelect('debt-customer-select');
    UI.displayDebts();

    // --- Event: Add a Debt ---
    document.querySelector('#debt-form').addEventListener('submit', (e) => {
        e.preventDefault();

        const customerId = document.querySelector('#debt-customer-select').value;
        const amount = document.querySelector('#debt-amount').value;
        const description = document.querySelector('#debt-description').value.trim();

        if (customerId === '' || amount === '') {
            UI.showAlert('يرجى اختيار عميل وإدخال المبلغ', 'danger');
        } else {
            const debt = { customerId, amount, description };
            Store.addDebt(debt);
            UI.addDebtToList(debt);
            UI.showAlert('تمت إضافة الدين بنجاح', 'success');
            UI.clearFields('debt-form');
        }
    });

    // --- Initialize Fault Section ---
    UI.populateCustomerSelect('fault-customer-select');
    UI.displayFaults();

    // --- Event: Add a Fault ---
    document.querySelector('#fault-form').addEventListener('submit', (e) => {
        e.preventDefault();

        const customerId = document.querySelector('#fault-customer-select').value;
        const deviceType = document.querySelector('#fault-device-type').value.trim();
        const description = document.querySelector('#fault-description').value.trim();

        if (customerId === '' || deviceType === '' || description === '') {
            UI.showAlert('يرجى تعبئة جميع الحقول', 'danger');
        } else {
            const fault = { customerId, deviceType, description };
            Store.addFault(fault);
            UI.addFaultToList(fault);
            UI.showAlert('تم تسجيل العطل بنجاح', 'success');
            UI.clearFields('fault-form');
        }
    });

    // --- DOM Element Selection ---
    const editModal = document.getElementById('edit-modal');
    const closeModalButton = document.querySelector('.close-button');
    const editForm = document.getElementById('edit-form');
    const editIdInput = document.getElementById('edit-id');
    const editFormContent = document.getElementById('edit-form-content');
    const confirmModal = document.getElementById('confirm-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');

    // --- State Management ---
    let itemToDelete = null;

    // --- Modal Logic ---
    const openEditModal = (id, type) => {
        editIdInput.value = id;
        editIdInput.dataset.type = type;
        editFormContent.innerHTML = ''; // Clear previous form

        if (type === 'customer') {
            const customer = Store.getCustomers().find(c => c.id === id);
            editFormContent.innerHTML = `
                <div class="form-group"><label>الاسم</label><input type="text" id="edit-customer-name" value="${customer.name}" required></div>
                <div class="form-group"><label>الهاتف</label><input type="tel" id="edit-customer-phone" value="${customer.phone}" required></div>
                <div class="form-group"><label>العنوان</label><input type="text" id="edit-customer-address" value="${customer.address}"></div>`;
        } else if (type === 'debt') {
            const debt = Store.getDebts().find(d => d.id === id);
            editFormContent.innerHTML = `
                <div class="form-group"><label>المبلغ</label><input type="number" id="edit-debt-amount" value="${debt.amount}" required></div>
                <div class="form-group"><label>الوصف</label><input type="text" id="edit-debt-description" value="${debt.description}"></div>`;
        } else if (type === 'fault') {
            const fault = Store.getFaults().find(f => f.id === id);
            editFormContent.innerHTML = `
                <div class="form-group"><label>نوع الجهاز</label><input type="text" id="edit-fault-device-type" value="${fault.deviceType}" required></div>
                <div class="form-group"><label>وصف العطل</label><textarea id="edit-fault-description" rows="4" required>${fault.description}</textarea></div>`;
        }
        editModal.style.display = 'block';
    };

    const closeEditModal = () => { editModal.style.display = 'none'; };
    const openConfirmModal = (id, type, element) => { itemToDelete = { id, type, element }; confirmModal.style.display = 'block'; };
    const closeConfirmModal = () => { itemToDelete = null; confirmModal.style.display = 'none'; };

    // --- Event Listeners ---
    // Main delegated event listener for table actions
    document.querySelector('main').addEventListener('click', (e) => {
        const target = e.target;
        const row = target.closest('tr');
        if (!row && !target.classList.contains('export-json') && !target.classList.contains('export-csv')) return;

        if (target.classList.contains('edit')) {
            openEditModal(row.dataset.id, row.closest('tbody').id.split('-')[0]);
        } else if (target.classList.contains('delete')) {
            openConfirmModal(row.dataset.id, row.closest('tbody').id.split('-')[0], row);
        } else if (target.classList.contains('export-json')) {
            const type = target.dataset.type;
            exportToJson(Store[`get${type.charAt(0).toUpperCase() + type.slice(1)}`](), `${type}.json`);
        } else if (target.classList.contains('export-csv')) {
            const type = target.dataset.type;
            exportToCsv(Store[`get${type.charAt(0).toUpperCase() + type.slice(1)}`](), `${type}.csv`);
        }
    });

    // Form submission listeners
    document.querySelector('#customer-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.querySelector('#customer-name').value.trim();
        const phone = document.querySelector('#customer-phone').value.trim();
        if (name === '' || phone === '') return UI.showAlert('يرجى ملء حقلي الاسم ورقم الهاتف', 'danger');

        const customer = { name, phone, address: document.querySelector('#customer-address').value.trim() };
        const newCustomer = Store.addCustomer(customer);
        UI.addCustomerToList(newCustomer);
        UI.showAlert('تمت إضافة العميل بنجاح', 'success');
        UI.clearFields('customer-form');
    });

    document.querySelector('#debt-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const customerId = document.querySelector('#debt-customer-select').value;
        const amount = document.querySelector('#debt-amount').value;
        if (customerId === '' || amount === '') return UI.showAlert('يرجى اختيار عميل وإدخال المبلغ', 'danger');

        const debt = { customerId, amount, description: document.querySelector('#debt-description').value.trim() };
        const newDebt = Store.addDebt(debt);
        UI.addDebtToList(newDebt);
        UI.showAlert('تمت إضافة الدين بنجاح', 'success');
        UI.clearFields('debt-form');
    });

    document.querySelector('#fault-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const customerId = document.querySelector('#fault-customer-select').value;
        const deviceType = document.querySelector('#fault-device-type').value.trim();
        const description = document.querySelector('#fault-description').value.trim();
        if (customerId === '' || deviceType === '' || description === '') return UI.showAlert('يرجى تعبئة جميع الحقول', 'danger');

        const fault = { customerId, deviceType, description };
        const newFault = Store.addFault(fault);
        UI.addFaultToList(newFault);
        UI.showAlert('تم تسجيل العطل بنجاح', 'success');
        UI.clearFields('fault-form');
    });

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = editIdInput.value;
        const type = editIdInput.dataset.type;

        if (type === 'customer') {
            const updatedCustomer = { id, name: document.getElementById('edit-customer-name').value, phone: document.getElementById('edit-customer-phone').value, address: document.getElementById('edit-customer-address').value };
            Store.updateCustomer(updatedCustomer);
            UI.updateCustomerInList(updatedCustomer);
            UI.showAlert('تم تحديث بيانات العميل بنجاح', 'success');
        } else if (type === 'debt') {
            const debt = Store.getDebts().find(d => d.id === id);
            const updatedDebt = { id, customerId: debt.customerId, amount: document.getElementById('edit-debt-amount').value, description: document.getElementById('edit-debt-description').value };
            Store.updateDebt(updatedDebt);
            UI.updateDebtInList(updatedDebt);
            UI.showAlert('تم تحديث الدين بنجاح', 'success');
        } else if (type === 'fault') {
            const fault = Store.getFaults().find(f => f.id === id);
            const updatedFault = { id, customerId: fault.customerId, deviceType: document.getElementById('edit-fault-device-type').value, description: document.getElementById('edit-fault-description').value };
            Store.updateFault(updatedFault);
            UI.updateFaultInList(updatedFault);
            UI.showAlert('تم تحديث العطل بنجاح', 'success');
        }
        closeEditModal();
    });

    // Modal control listeners
    closeModalButton.addEventListener('click', closeEditModal);
    window.addEventListener('click', (e) => { if (e.target === editModal) closeEditModal(); });
    cancelDeleteBtn.addEventListener('click', closeConfirmModal);
    confirmDeleteBtn.addEventListener('click', () => {
        if (itemToDelete) {
            const { id, type, element } = itemToDelete;
            if (type === 'customer') { Store.deleteCustomer(id); UI.showAlert('تم حذف العميل بنجاح', 'success'); }
            else if (type === 'debt') { Store.deleteDebt(id); UI.showAlert('تم حذف الدين بنجاح', 'success'); }
            else if (type === 'fault') { Store.deleteFault(id); UI.showAlert('تم حذف العطل بنجاح', 'success'); }
            element.remove();
            closeConfirmModal();
        }
    });

    // --- Initial Data Load & Search Setup ---
    UI.displayCustomers();
    UI.displayDebts();
    UI.displayFaults();
    UI.populateCustomerSelect('debt-customer-select');
    UI.populateCustomerSelect('fault-customer-select');
    addSearchFunctionality('customer-search', 'customer-list');
    addSearchFunctionality('debt-search', 'debt-list');
    addSearchFunctionality('fault-search', 'fault-list');
});
