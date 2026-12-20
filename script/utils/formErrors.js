// Добавлено: общие функции для отображения ошибок валидации и запросов API в формах.
export function clearFormErrors(form) {
    form.querySelectorAll('.form-error-summary, .field-error').forEach((element) => element.remove());
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
        field.removeAttribute('aria-invalid');
    });
}

export function showFormError(form, error) {
    clearFormErrors(form);

    const fieldErrors = error.errors || [];
    fieldErrors.forEach(({ field, message }) => {
        const input = form.elements.namedItem(field);
        const container = input?.closest('div');

        if (!container) return;

        input.setAttribute('aria-invalid', 'true');
        const messageElement = document.createElement('p');
        messageElement.className = 'field-error';
        messageElement.textContent = message;
        container.append(messageElement);
    });

    const summary = document.createElement('p');
    setInterval(() => {
        summary.remove()
    }, 4000);
    summary.className = 'form-error-summary';
    summary.setAttribute('role', 'alert');
    summary.textContent = fieldErrors.length
        ? 'Please review the highlighted fields.'
        : error instanceof TypeError
            ? 'Unable to connect to the server. Please check your connection and try again.'
            : error.message || 'Something went wrong. Please try again.';
    form.prepend(summary);
}
