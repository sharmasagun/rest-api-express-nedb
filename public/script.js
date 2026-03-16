
const statusMsg = document.getElementById('status-message');
const resultsContainer = document.getElementById('results-container');
const searchInput = document.getElementById('search-input');
const jsonInput = document.getElementById('json-input');
const btnSearch = document.getElementById('btn-search');
const btnCreate = document.getElementById('btn-create');
const btnModalSubmit = document.getElementById('btn-modal-submit');
const btnModalCancel = document.getElementById('btn-modal-cancel');


searchInput.addEventListener('keydown',e=>{
    if(e.key === 'Enter'){
        handleSearch();
    }
});
btnSearch.addEventListener('click', handleSearch);
btnCreate.addEventListener('click', () => openModal('POST'));
btnModalCancel.addEventListener('click', closeModal);


// --- Modal Logic ---
function openModal(action, id = null) {
    document.getElementById('modal-title').innerText = `${action} Document ${id ? '('+id+')' : ''}`;
    document.getElementById('modal-overlay').style.display = 'flex';
    if(action === 'PATCH'){
        btnModalSubmit.innerText = 'Update';
        btnModalSubmit.onclick = ()=>{
            handleUpdate(id, jsonInput.value);
            closeModal();
        }
    }else if(action === 'PUT'){
        btnModalSubmit.innerText = 'Replace';
        btnModalSubmit.onclick = ()=>{
            handleReplace(id, jsonInput.value);
            closeModal();
        }
    }else{
        btnModalSubmit.innerText = 'Create';
        btnModalSubmit.onclick = ()=>{
            handleCreate(jsonInput.value);
            closeModal();
        }
    }
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('json-input').value = '';
}

function showStatus(msg) {
    statusMsg.innerText = msg;
    statusMsg.className = '';
}

function showSuccess(msg) {
    statusMsg.innerText = msg;
    statusMsg.className = 'success';
}

function showError(msg){
    statusMsg.innerText = msg;
    statusMsg.className = 'error';
}


// --- Show Documents ---

function showDocument(doc){
    if(!doc?._id)return;
    let div = document.getElementById(doc._id);
    if(div){
        div.innerHTML = '';
    }else{
        div = document.createElement('div');
        div.className = 'doc-card';
        div.id = doc._id;
        resultsContainer.appendChild(div);
    }
    // data
    const docContent = document.createElement('div');
    docContent.className = 'doc-data';
    docContent.innerText = JSON.stringify(doc, null, 2);
    div.appendChild(docContent);
    // update button
    const patchBtn = document.createElement('button');
    patchBtn.innerText = 'Edit';
    patchBtn.addEventListener('click', () => openModal('PATCH', doc._id));
    div.appendChild(patchBtn);
    // replace button
    const putBtn = document.createElement('button');
    putBtn.innerText = 'Replace';
    putBtn.addEventListener('click', () => openModal('PUT', doc._id));
    div.appendChild(putBtn);
    // delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.innerText = 'Delete';
    deleteBtn.classList.add('btn-danger');
    deleteBtn.addEventListener('click', () => handleDelete(doc._id));
    div.appendChild(deleteBtn);
}

function showDocuments(docs) {
    resultsContainer.innerHTML = '';
    docs.forEach(showDocument);
}



const API_ENDPOINT = '/data';

async function handleSearch() {
    const query = searchInput.value.trim();
    showStatus('Searching...');
    try {
        let queryObj = {};
        if (query) {
            try {
                queryObj = JSON.parse(query);   // user typed real JSON
            } catch {
                queryObj = query;
            }
        }
        const res = await fetch(API_ENDPOINT + '?q=' + encodeURIComponent(JSON.stringify(queryObj)));
        const docs = await res.json();
        if (docs.error) { showError(docs.error); return; }
        showDocuments(docs);
        showSuccess(`Found ${docs.length} document(s).`);
    } catch (err) {
        showError('Search failed: ' + err.message);
    }
}

async function handleCreate(rawJson) {
    showStatus('Creating...');
    try {
        const res = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: rawJson                               // send the raw JSON string
        });
        const doc = await res.json();
        if (doc.error) { showError(doc.error); return; }
        showDocument(doc);                              // server returns full doc with _id
        showSuccess('Created new document with ID: ' + doc._id);
    } catch (err) {
        showError('Create failed: ' + err.message);
    }
}

async function handleUpdate(id, rawJson) {
    showStatus('Updating...');
    try {
        const res = await fetch(`${API_ENDPOINT}/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: rawJson                               // only the fields to change
        });
        const data = await res.json();
        if (data.error) { showError(data.error); return; }
        // Re-fetch the updated doc so the card reflects the new state
        const getRes = await fetch(`${API_ENDPOINT}?q=` + encodeURIComponent(JSON.stringify({ _id: id })));
        const docs = await getRes.json();
        if (docs.length) showDocument(docs[0]);
        showSuccess('Updated document with ID: ' + id);
    } catch (err) {
        showError('Update failed: ' + err.message);
    }
}

async function handleReplace(id, rawJson) {
    showStatus('Replacing...');
    try {
        const res = await fetch(`${API_ENDPOINT}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: rawJson                               // entire replacement body
        });
        const data = await res.json();
        if (data.error) { showError(data.error); return; }
        // Re-fetch to show the authoritative stored version
        const getRes = await fetch(`${API_ENDPOINT}?q=` + encodeURIComponent(JSON.stringify({ _id: id })));
        const docs = await getRes.json();
        if (docs.length) showDocument(docs[0]);
        showSuccess('Replaced document with ID: ' + id);
    } catch (err) {
        showError('Replace failed: ' + err.message);
    }
}

async function handleDelete(id) {
    if (!confirm(`Are you sure you want to delete document with ID ${id}?`)) return;
    showStatus('Deleting...');
    try {
        const res = await fetch(`${API_ENDPOINT}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.error) { showError(data.error); return; }
        document.getElementById(id)?.remove();
        showSuccess('Deleted document with ID: ' + id);
    } catch (err) {
        showError('Delete failed: ' + err.message);
    }
}