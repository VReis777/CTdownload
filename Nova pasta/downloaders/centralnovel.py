from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup


class CentralNovelDownloader:

    def __init__(self, url):
        self.url = url

    def get_page(self):

        with sync_playwright() as p:

            browser = p.chromium.launch(
                headless=False
            )

            page = browser.new_page()

            page.goto(
                self.url,
                wait_until="networkidle"
            )

            page.wait_for_timeout(5000)

            html = page.content()

            browser.close()

        return BeautifulSoup(html, "lxml")

    def get_info(self):

        soup = self.get_page()

        print(soup.title.text)

        return soup.title.text

    def get_chapters(self):

        soup = self.get_page()

        links = []

        for a in soup.find_all("a", href=True):

            href = a["href"]

            texto = a.get_text(" ", strip=True).lower()

            if "cap" in texto or "chapter" in texto:

                links.append(href)

        return list(dict.fromkeys(links))