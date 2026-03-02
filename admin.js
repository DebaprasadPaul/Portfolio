// Initialize Supabase Client
const supabaseUrl = 'https://vuwcteptjgnmkyvmmgtw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1d2N0ZXB0amdubWt5dm1tZ3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzMDQxOTcsImV4cCI6MjA4Njg4MDE5N30._gcOTJp901q04T3LHrTqBNAbCzK6FGZWDfQ4LaieHfQ';
const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

// DOM Elements
const projectForm = document.getElementById('projectForm');
const formTitle = document.getElementById('formTitle');
const projectIdInput = document.getElementById('projectId');
const titleInput = document.getElementById('projectTitle');
const headlineInput = document.getElementById('projectHeadline');
const skillsInput = document.getElementById('projectSkills');
const descInput = document.getElementById('projectDescription');
const reportUrlInput = document.getElementById('projectReportUrl');
const githubUrlInput = document.getElementById('projectGithubUrl');
const cancelBtn = document.getElementById('cancelBtn');
const submitBtn = document.getElementById('submitBtn');
const formFeedback = document.getElementById('formFeedback');
const adminProjectsList = document.getElementById('adminProjectsList');
const loadingState = document.getElementById('loadingState');

// Load existing projects on load
document.addEventListener('DOMContentLoaded', fetchProjects);

async function fetchProjects() {
    loadingState.style.display = 'block';
    adminProjectsList.innerHTML = '';

    const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('id', { ascending: true }); // or order by created_at

    loadingState.style.display = 'none';

    if (error) {
        console.error('Error fetching projects:', error);
        loadingState.style.display = 'block';
        loadingState.innerText = 'Error loading projects: ' + error.message;
        return;
    }

    if (data && data.length > 0) {
        data.forEach(project => {
            adminProjectsList.appendChild(createProjectCard(project));
        });
    } else {
        loadingState.style.display = 'block';
        loadingState.innerText = 'No projects found in the database. Add your first one!';
    }
}

function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'admin-project-card';
    card.innerHTML = `
    <div class="admin-project-header">
      <div>
        <div class="admin-project-title">${project.title}</div>
        <div class="admin-project-headline">${project.headline}</div>
      </div>
      <div class="admin-project-actions">
        <button class="btn btn-sm btn-outline edit-btn">Edit</button>
        <button class="btn btn-sm btn-danger delete-btn">Delete</button>
      </div>
    </div>
  `;

    // Attach event listeners
    const editBtn = card.querySelector('.edit-btn');
    const deleteBtn = card.querySelector('.delete-btn');

    editBtn.addEventListener('click', () => populateFormForEdit(project));
    deleteBtn.addEventListener('click', () => deleteProject(project.id, project.title));

    return card;
}

// Form Submission (Create or Update)
projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const projectData = {
        title: titleInput.value.trim(),
        headline: headlineInput.value.trim(),
        skills: skillsInput.value.trim(),
        description: descInput.value.trim(),
        report_url: reportUrlInput.value.trim(),
        github_url: githubUrlInput.value.trim()
    };

    const currentId = projectIdInput.value;
    submitBtn.disabled = true;
    submitBtn.innerText = 'Saving...';

    let errorMsg = null;

    if (currentId) {
        // UPDATE
        const { error } = await supabase
            .from('portfolio_projects')
            .update(projectData)
            .eq('id', currentId);
        if (error) errorMsg = error.message;
    } else {
        // INSERT
        const { error } = await supabase
            .from('portfolio_projects')
            .insert([projectData]);
        if (error) errorMsg = error.message;
    }

    submitBtn.disabled = false;
    submitBtn.innerText = 'Save Project';

    if (errorMsg) {
        showFeedback('Error: ' + errorMsg, 'error');
    } else {
        showFeedback('Project saved successfully!', 'success');
        resetForm();
        fetchProjects(); // Refresh the list
    }
});

function populateFormForEdit(project) {
    formTitle.innerText = `Edit: ${project.title}`;
    projectIdInput.value = project.id;
    titleInput.value = project.title;
    headlineInput.value = project.headline;
    skillsInput.value = project.skills;
    descInput.value = project.description;
    reportUrlInput.value = project.report_url;
    githubUrlInput.value = project.github_url;

    cancelBtn.style.display = 'inline-flex';
    submitBtn.innerText = 'Update Project';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    projectForm.reset();
    projectIdInput.value = '';
    formTitle.innerText = 'Add New Project';
    cancelBtn.style.display = 'none';
    submitBtn.innerText = 'Save Project';
    formFeedback.innerText = '';
}

async function deleteProject(id, title) {
    if (confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
        const { error } = await supabase
            .from('portfolio_projects')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Error deleting project: ' + error.message);
        } else {
            fetchProjects();
            if (projectIdInput.value == id) {
                resetForm(); // clear form if we happen to be editing the deleted item
            }
        }
    }
}

function showFeedback(msg, type) {
    formFeedback.innerText = msg;
    formFeedback.className = `feedback-msg ${type}`;
    setTimeout(() => {
        formFeedback.innerText = '';
    }, 5000);
}
