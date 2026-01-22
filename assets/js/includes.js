// Dynamic includes for header and footer
document.addEventListener('DOMContentLoaded', function() {
  // Load header
  fetch('includes/header.html')
    .then(response => response.text())
    .then(data => {
      document.body.insertAdjacentHTML('afterbegin', data);
      updateSiteInfo();
    })
    .catch(error => console.error('Error loading header:', error));

  // Load footer
  fetch('includes/footer.html')
    .then(response => response.text())
    .then(data => {
      document.body.insertAdjacentHTML('beforeend', data);
    })
    .catch(error => console.error('Error loading footer:', error));
});

// Update site information from config
function updateSiteInfo() {
  if (window.SITE_CONFIG) {
    // Update title
    const titleElement = document.getElementById('page-title');
    if (titleElement && window.PAGE_CONFIG && window.PAGE_CONFIG.title) {
      titleElement.textContent = window.PAGE_CONFIG.title;
    } else if (titleElement) {
      titleElement.textContent = SITE_CONFIG.defaultTitle;
    }

    // Update meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      if (window.PAGE_CONFIG && window.PAGE_CONFIG.description) {
        metaDesc.content = window.PAGE_CONFIG.description;
      } else {
        metaDesc.content = SITE_CONFIG.defaultDescription;
      }
    }

    // Update logo
    const navLogo = document.getElementById('nav-logo');
    if (navLogo) navLogo.textContent = SITE_CONFIG.logo;

    const footerLogo = document.getElementById('footer-logo');
    if (footerLogo) footerLogo.textContent = SITE_CONFIG.logo;

    // Update navigation links
    const navLinks = document.getElementById('nav-links');
    if (navLinks) {
      const linksHtml = SITE_CONFIG.navLinks.map(link =>
        `<li><a href="${link.href}">${link.text}</a></li>`
      ).join('') + '<li><button class="dark-mode-toggle" onclick="toggleDarkMode()">🌙</button></li>';
      navLinks.innerHTML = linksHtml;
    }

    // Update footer links
    const footerLinks = document.getElementById('footer-links');
    if (footerLinks) {
      const linksHtml = SITE_CONFIG.footerLinks.map(link =>
        `<li><a href="${link.href}">${link.text}</a></li>`
      ).join('');
      footerLinks.innerHTML = linksHtml;
    }
  }
}
