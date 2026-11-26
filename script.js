
const previewForm = document.getElementById('previewForm');
const urlInput = document.getElementById('urlInput');
const message = document.getElementById('message');

const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const previewDomain = document.getElementById('previewDomain');
const previewTitle = document.getElementById('previewTitle');
const previewDescription = document.getElementById('previewDescription');
const previewLink = document.getElementById('previewLink');
const copyButton = document.getElementById('copyButton');

let currentURL = '';

previewForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const url = urlInput.value.trim();

  if (!url) {
    showMessage('Please enter a website URL.');
    return;
  }

  try {
    const parsedURL = new URL(url);

    if (!['http:', 'https:'].includes(parsedURL.protocol)) {
      showMessage('Please enter a valid HTTP or HTTPS URL.');
      return;
    }

    currentURL = parsedURL.href;

    message.textContent = 'Generating preview...';
    previewContainer.classList.add('hidden');

    const apiURL = `https://api.microlink.io/?url=${encodeURIComponent(currentURL)}`;

    const response = await fetch(apiURL);

    if (!response.ok) {
      throw new Error('Unable to fetch website information.');
    }

    const result = await response.json();

    if (result.status !== 'success' || !result.data) {
      throw new Error('Preview information is unavailable.');
    }

    const data = result.data;

    previewDomain.textContent = data.publisher || parsedURL.hostname;
    previewTitle.textContent = data.title || parsedURL.hostname;
    previewDescription.textContent =
      data.description || 'No description available for this website.';

    previewImage.src =
      data.image?.url ||
      'https://placehold.co/800x400/f6ebd3/0b4f3e?text=Website+Preview';

    previewImage.alt = `Preview of ${parsedURL.hostname}`;

    previewLink.href = currentURL;
    previewContainer.classList.remove('hidden');

    showMessage('Preview generated successfully!');
  } catch (error) {
    previewContainer.classList.add('hidden');
    showMessage('Unable to generate preview. Check the URL and try again.');
    console.error(error);
  }
});

copyButton.addEventListener('click', async () => {
  if (!currentURL) return;

  try {
    await navigator.clipboard.writeText(currentURL);
    copyButton.textContent = 'Copied!';

    setTimeout(() => {
      copyButton.textContent = 'Copy Link';
    }, 1500);
  } catch (error) {
    showMessage('Unable to copy link. Please copy it manually.');
  }
});

function showMessage(text) {
  message.textContent = text;
}
