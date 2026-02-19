// Student Form Handler
// Handles form validation, submission, and Google Sheets integration

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('studentForm');
    const submitBtn = document.getElementById('submitBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const successMessage = document.getElementById('successMessage');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');

    // Form fields
    const fields = {
        studentId: document.getElementById('studentId'),
        studentName: document.getElementById('studentName'),
        question1: document.getElementById('question1'),
        question2: document.getElementById('question2'),
        question3: document.getElementById('question3'),
        question4: document.getElementById('question4'),
        survey1: document.getElementsByName('survey1'),
        survey2: document.getElementById('survey2')
    };

    // Load saved draft from localStorage
    loadDraft();

    // Auto-save draft as user types
    Object.keys(fields).forEach(key => {
        if (key !== 'survey1') {
            fields[key].addEventListener('input', saveDraft);
        }
    });

    // Save draft for radio buttons
    fields.survey1.forEach(radio => {
        radio.addEventListener('change', saveDraft);
    });

    // Update progress as user fills the form
    form.addEventListener('input', updateProgress);
    form.addEventListener('change', updateProgress);

    // Form submission
    form.addEventListener('submit', handleSubmit);

    // Initial progress update
    updateProgress();

    /**
     * Save form data to localStorage as draft
     */
    function saveDraft() {
        const draft = {
            studentId: fields.studentId.value,
            studentName: fields.studentName.value,
            question1: fields.question1.value,
            question2: fields.question2.value,
            question3: fields.question3.value,
            question4: fields.question4.value,
            survey1: getRadioValue(fields.survey1),
            survey2: fields.survey2.value,
            timestamp: new Date().toISOString()
        };

        localStorage.setItem('studentFormDraft', JSON.stringify(draft));
    }

    /**
     * Load draft from localStorage
     */
    function loadDraft() {
        const draft = localStorage.getItem('studentFormDraft');
        if (!draft) return;

        try {
            const data = JSON.parse(draft);

            fields.studentId.value = data.studentId || '';
            fields.studentName.value = data.studentName || '';
            fields.question1.value = data.question1 || '';
            fields.question2.value = data.question2 || '';
            fields.question3.value = data.question3 || '';
            fields.question4.value = data.question4 || '';
            fields.survey2.value = data.survey2 || '';

            if (data.survey1) {
                const radio = document.getElementById(`survey1_${data.survey1}`);
                if (radio) radio.checked = true;
            }

            updateProgress();
        } catch (error) {
            console.error('Error loading draft:', error);
        }
    }

    /**
     * Update progress bar based on filled fields
     */
    function updateProgress() {
        const totalFields = 8;
        let filledFields = 0;

        // Check text inputs and textareas (any content counts)
        if (fields.studentId.value.trim()) filledFields++;
        if (fields.studentName.value.trim()) filledFields++;
        if (fields.question1.value.trim()) filledFields++;
        if (fields.question2.value.trim()) filledFields++;
        if (fields.question3.value.trim()) filledFields++;
        if (fields.question4.value.trim()) filledFields++;
        if (getRadioValue(fields.survey1)) filledFields++;
        if (fields.survey2.value.trim()) filledFields++;

        const progress = Math.round((filledFields / totalFields) * 100);
        progressFill.style.width = progress + '%';
        progressText.textContent = `${progress}% 완료`;
    }

    /**
     * Get selected radio button value
     */
    function getRadioValue(radios) {
        for (let radio of radios) {
            if (radio.checked) return radio.value;
        }
        return null;
    }

    /**
     * Validate form fields (minimal validation - only check student ID and name)
     */
    function validateForm() {
        let isValid = true;

        // Clear all previous errors
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error');
        });

        // Only validate student ID and name (required for identification)
        if (!fields.studentId.value.trim()) {
            showError(fields.studentId, '학번을 입력해주세요');
            isValid = false;
        }

        if (!fields.studentName.value.trim()) {
            showError(fields.studentName, '이름을 입력해주세요');
            isValid = false;
        }

        // All other fields are optional - no validation needed

        return isValid;
    }

    /**
     * Show error message for a field
     */
    function showError(element, message) {
        const formGroup = element.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('error');
            const errorElement = formGroup.querySelector('.form-error');
            if (errorElement && message) {
                errorElement.textContent = message;
            }
        }
    }

    /**
     * Handle form submission
     */
    async function handleSubmit(e) {
        e.preventDefault();

        // Validate form
        if (!validateForm()) {
            // Scroll to first error
            const firstError = document.querySelector('.form-group.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Prepare data
        const formData = {
            timestamp: new Date().toISOString(),
            studentId: fields.studentId.value.trim(),
            studentName: fields.studentName.value.trim(),
            question1: fields.question1.value.trim(),
            question2: fields.question2.value.trim(),
            question3: fields.question3.value.trim(),
            question4: fields.question4.value.trim(),
            survey1: getRadioValue(fields.survey1),
            survey1Label: CONFIG.SURVEY_SCALE.LABELS[parseInt(getRadioValue(fields.survey1)) - 1],
            survey2: fields.survey2.value.trim()
        };

        // Show loading
        loadingOverlay.classList.add('active');
        submitBtn.disabled = true;

        try {
            // Submit to Google Sheets
            await submitToGoogleSheets(formData);

            // Success!
            form.classList.add('hidden');
            successMessage.classList.remove('hidden');

            // Clear draft
            localStorage.removeItem('studentFormDraft');

            // Scroll to success message
            successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

        } catch (error) {
            console.error('Submission error:', error);
            alert('제출 중 오류가 발생했습니다. 다시 시도해주세요.\n\n오류: ' + error.message);
            submitBtn.disabled = false;
        } finally {
            loadingOverlay.classList.remove('active');
        }
    }

    /**
     * Submit data to Google Sheets via Apps Script
     */
    async function submitToGoogleSheets(data) {
        // Check if Google Script URL is configured
        if (!CONFIG.GOOGLE_SCRIPT_URL || CONFIG.GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
            throw new Error('Google Apps Script URL이 설정되지 않았습니다. config.js 파일을 확인해주세요.');
        }

        const response = await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Google Apps Script requires no-cors
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        // Note: With no-cors mode, we can't read the response
        // We assume success if no error is thrown

        // Simulate delay for better UX
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
});
