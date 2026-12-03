<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-section">
        <h3 class="footer-title">Site Pages</h3>
        <ul>
          <li><nuxt-link to="/">Home Page</nuxt-link></li>
          <li><nuxt-link to="/projects">Data</nuxt-link></li>
          <li><nuxt-link to="/notebooks">Notebooks</nuxt-link></li>
          <li><nuxt-link to="/about">About</nuxt-link></li>
        </ul>
      </div>
      <div class="footer-section">
        <h3 class="footer-title">Resources</h3>
        <ul>
          <li><a href="https://cde.epilepsy.science" target="_blank" rel="noopener" title="Common Data Elements">CDEs <el-icon :size="12" class="external-icon"><TopRight /></el-icon></a></li>
        </ul>
      </div>
      <!-- TODO: Review the URLs and update as needed per the requirements from stakeholders -->
      <div class="footer-section">
        <h3 class="footer-title">Connect</h3>
        <ul>
          <li><a href="https://forms.gle/FEFiDXQG3VB2aVW57" target="_blank">Contact Us</a></li>
          <li><nuxt-link to="/dataset-proposal">Propose a Dataset</nuxt-link></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      © 2024 Epilepsy.Science
    </div>
  </footer>
</template>

<script setup>
import { TopRight } from "@element-plus/icons-vue";
</script>

<style lang="scss" scoped>
.footer {
  padding: 20px;
  background-color: #fff;
  font-family: Arial, sans-serif;
  color: #000;
  text-align: center;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}

.footer-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  max-width: 80vw;
  margin: 0 auto;
}

.footer-section {
  text-align: center;

  ul {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      margin-bottom: 5px;

      a {
        text-decoration: none;
        color: #333;
        font-size: 1rem;
      }
      a:hover {
        text-decoration: underline;
      }
    }
  }
}

.footer-title {
  font-size: 1.2rem;
  font-weight: bold;
  line-height: 1.2;
  margin-bottom: 12px;
  position: relative;

  &::after {
    content: "";
    display: block;
    height: 2px;
    background-color: black;
    margin: 4px auto 0;
  }
}

.external-icon {
  margin-left: 2px;
  vertical-align: middle;
}

.footer-bottom {
  text-align: center;
  margin-top: 20px;
  font-size: 0.9rem;
  color: #666;
}

/* Larger screens */
@media (min-width: 768px) {
  .footer-container {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
    text-align: left;

    .footer-section {
      margin-bottom: 0;
      text-align: left;
    }
  }

  .footer-bottom {
    text-align: left;
    font-size: 0.8rem;
    color: #666;
    margin-top: 20px;
    max-width: 80vw;
    margin-inline: auto;
  }
}

@media (min-width: 1024px) {
  .footer-container {
    gap: 128px;
  }
}
</style>