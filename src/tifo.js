import QRCode from 'qrcode';
import './tifo.css';

const pageUrl = new URL('./', window.location.href).href;
const canvas = document.querySelector('#qr');
QRCode.toCanvas(canvas, pageUrl, { width: 220, margin: 2, color: { dark: '#151515', light: '#ffffff' } }).catch(() => {
  canvas.replaceWith(document.createTextNode(pageUrl));
});
const share = document.querySelector('#share');
if (navigator.share) {
  share.hidden = false;
  share.addEventListener('click', async () => {
    try {
      await navigator.share({ title: 'TIFO Muse France · Montpellier', text: 'Participez au TIFO lumineux de Muse France !', url: pageUrl });
    } catch (error) {
      if (error.name !== 'AbortError') document.querySelector('#share-status').textContent = 'Partage impossible : copiez l’adresse de cette page.';
    }
  });
}
