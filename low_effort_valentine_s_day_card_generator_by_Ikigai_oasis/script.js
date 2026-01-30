document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateCard');
  const shareBtn = document.getElementById('shareCard');
  const messageParagraph = document.querySelector('.message');
  const signatureDiv = document.querySelector('.signature');
  const cardDiv = document.getElementById('card');
  const fromInput = document.getElementById('fromName');
  const forInput = document.getElementById('forName');
  const contentArea = document.querySelector('.contentArea');
  const valentineImage = document.querySelector('.valentineImage');
  const uploadInput = document.getElementById('uploadImage');
  const uploadLabel = document.querySelector('.uploadLabel');
  // single select dropdown for quick sharing
  const shareSelect = document.getElementById('shareSelect');

  // Keep track of the latest uploaded image (prefer this over random picks)
  let uploadedImageSrc = null;

  // Various shades of pink for the card backgrounds
  const pinkBackgrounds = [
    "#ffc0cb", // pink
    "#ffb6c1", // light pink
    "#ff69b4", // hot pink
    "#ff1493", // deep pink
    "#ff82ab", // intense pink
    "#ffe4e1"  // pale/misty rose
  ];

  // Start with project images; uploaded images will be appended
  const images = [
    '1.png',
    '2.png',
    '3.png.jpeg',
    'IMG_0801.jpeg',
    'IMG_0800.jpeg',
    'IMG_0797.jpeg',
    'IMG_0799.jpeg',
    'IMG_0805.png',
    'IMG_0802.webp',
    'IMG_0798.jpeg',
    'IMG_0804.jpeg'
  ];

  // Funny, sarcastic, or "low effort" romantic phrases
  const funnyPhrases = [
    "Roses are red, violets are blue, I forgot the rest, but hey, Happy Valentine's Day!",
    "You're as sweet as overpriced chocolate. Happy Valentine's Day!",
    "I love you more than naps... and that's saying a lot!",
    "Our love is like a bad Wi-Fi signal – frustrating yet addictive.",
    "Cupid may have missed, but at least you got this card.",
    "I was going to write you a poem, but then I got distracted. Enjoy!",
    "You're the reason I check my phone every five minutes.",
    "Love may be complicated, but this card isn't. Happy V-Day!"
  ];

  function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function getAIPhrase() {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(getRandomElement(funnyPhrases));
      }, 350);
    });
  }

  function setSignaturePosition() {
    signatureDiv.classList.remove('left', 'right');
    const position = Math.random() < 0.5 ? 'left' : 'right';
    signatureDiv.classList.add(position);
  }

  // Choose image source: prefer uploadedImageSrc if set, otherwise random project asset
  function setImageSourceForCard() {
    if (uploadedImageSrc) return uploadedImageSrc;
    return getRandomElement(images);
  }

  function setImageAndAdaptFrame(imageSource) {
    valentineImage.onload = () => {
      const maxW = 640;
      const maxH = 480;
      const imgW = valentineImage.naturalWidth || valentineImage.width;
      const imgH = valentineImage.naturalHeight || valentineImage.height;
      if (imgW > 0 && imgH > 0) {
        const maxImgW = 260;
        const maxImgH = 360;
        const scale = Math.min(1, maxImgW / imgW, maxImgH / imgH);
        const displayImgW = Math.round(imgW * scale);
        const displayImgH = Math.round(imgH * scale);

        const newCardW = Math.min(maxW, displayImgW + 260);
        const newCardH = Math.min(maxH, Math.max(displayImgH + 120, 220));

        cardDiv.style.width = newCardW + 'px';
        cardDiv.style.height = newCardH + 'px';

        valentineImage.style.width = displayImgW + 'px';
        valentineImage.style.height = displayImgH + 'px';
      } else {
        cardDiv.style.width = '600px';
        cardDiv.style.height = '450px';
        valentineImage.style.width = '200px';
        valentineImage.style.height = '200px';
      }
    };

    contentArea.classList.remove('image-left', 'image-right');
    const position = Math.random() < 0.5 ? 'image-left' : 'image-right';
    contentArea.classList.add(position);

    valentineImage.src = imageSource;
  }

  function setRandomImageAndAdaptFrame() {
    const imageSource = setImageSourceForCard();
    setImageAndAdaptFrame(imageSource);
  }

  // Generate card
  async function generateCard() {
    const bgColor = getRandomElement(pinkBackgrounds);
    cardDiv.style.background = bgColor;
    cardDiv.style.animation = 'none';
    void cardDiv.offsetWidth;
    cardDiv.style.animation = 'fadeIn 0.45s ease-in-out';

    setRandomImageAndAdaptFrame();
    const phrase = await getAIPhrase();
    messageParagraph.textContent = phrase;

    const fromText = fromInput.value.trim() || "Anonymous";
    const forText = forInput.value.trim() || "Someone Special";
    signatureDiv.innerHTML = `<p class="signatureText">From: ${fromText}<br>For: ${forText}</p>`;
    setSignaturePosition();
  }

  generateBtn.addEventListener('click', generateCard);

  // Export card using html2canvas
  async function exportCardAsBlob() {
    const module = await import('https://esm.sh/html2canvas@1.4.1');
    const html2canvas = module.default || module;
    const audio = document.querySelector('audio');
    let audioHidden = false;
    if (audio && !audio.hidden) { audioHidden = true; audio.hidden = true; }

    const imgs = cardDiv.querySelectorAll('img');
    await Promise.all(Array.from(imgs).map(img => {
      if (img.complete) return Promise.resolve();
      return new Promise(res => { img.onload = img.onerror = res; });
    }));

    const canvas = await html2canvas(cardDiv, { backgroundColor: null, scale: 2 });
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (audioHidden) audio.hidden = false;
    return blob;
  }

  // Primary share: Web Share API with files, otherwise download + optional clipboard
  async function shareCard() {
    try {
      const blob = await exportCardAsBlob();
      const file = new File([blob], 'valentine-card.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Valentine Card', text: 'A funny valentine for you!' });
        return;
      }

      // Fallback download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'valentine-card.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      // try to copy to clipboard if possible
      if (navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        } catch (e) {}
      }
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Could not share — your card will be downloaded instead.');
    }
  }

  shareBtn.addEventListener('click', shareCard);

  // Upload handler: register uploaded image as preferred source and preview immediately
  uploadInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Set latest uploaded image as the authoritative source for future card generation
      uploadedImageSrc = reader.result;
      // Add to images list so it is also available for fallback or reuse
      images.push(reader.result);
      // Immediately pick uploaded image and regenerate to preview
      setImageAndAdaptFrame(reader.result);
      // Force subtle animation to indicate update
      cardDiv.style.animation = 'none';
      void cardDiv.offsetWidth;
      cardDiv.style.animation = 'fadeIn 0.3s ease-in-out';
    };
    reader.readAsDataURL(file);
  });

  // Clicking the visible label triggers the hidden file input
  if (uploadLabel) {
    uploadLabel.addEventListener('click', () => uploadInput.click());
  }

  // Social share buttons (fallback): export as blob, create object URL and open service-specific sharer
  async function shareToPlatform(platform) {
    try {
      const blob = await exportCardAsBlob();
      const url = URL.createObjectURL(blob);
      const text = encodeURIComponent(messageParagraph.textContent + ' — From ' + (fromInput.value || 'Anonymous'));
      let shareUrl = '';

      switch (platform) {
        case 'whatsapp':
          shareUrl = `https://api.whatsapp.com/send?text=${text}%20${encodeURIComponent(url)}`;
          break;
        case 'facebook':
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${text}`;
          break;
        case 'twitter':
          shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`;
          break;
        case 'linkedin':
          shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
          break;
        case 'snapchat':
          // Snapchat doesn't support direct web image share, open upload page
          shareUrl = 'https://www.snapchat.com/';
          break;
        case 'tiktok':
          shareUrl = 'https://www.tiktok.com/upload';
          break;
        case 'youtube':
          shareUrl = 'https://www.youtube.com/upload';
          break;
        default:
          shareUrl = url;
      }

      window.open(shareUrl, '_blank', 'noopener');
      // revoke URL after some time
      setTimeout(() => URL.revokeObjectURL(url), 20000);
    } catch (err) {
      console.error(err);
      alert('Could not prepare share link.');
    }
  }

  // Handle dropdown selection for sharing
  if (shareSelect) {
    shareSelect.addEventListener('change', async (e) => {
      const svc = e.target.value;
      if (!svc) return;
      // Reset selection back to placeholder after action
      try {
        await shareToPlatform(svc);
      } finally {
        // Small delay to avoid instant re-open on mobile
        setTimeout(() => { shareSelect.value = ''; }, 400);
      }
    });
  }

  // Ensure initial layout has safe spacing
  // Initialize with a generated card so layout is populated
  generateCard();
});