const {
  chromium,
} = require("/home/jj/.t3/runtime/versions/0.1.16/node_modules/playwright-core");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      "/home/jj/.t3/tools/chrome-headless-shell/linux64/158.0.8127.88/chrome-headless-shell",
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  const content = fs.readFileSync("iskre.html", "utf8").split("<script>")[0];
  await page.setContent(content);
  const body = await page.evaluate(() => {
    const rules = document.querySelector("#pravila p").outerHTML;
    const answers = [...document.querySelectorAll("#faq details")]
      .slice(2)
      .map(
        (item) =>
          "<h2>" +
          item.querySelector("summary").textContent +
          "</h2>" +
          item.querySelector("p").outerHTML,
      );
    return rules + answers.join("");
  });
  await page.setContent(`<!doctype html><html lang="hr"><meta charset="utf-8"><title>BuildMore | Nacrt pravilnika</title>
 <style>body{font:12pt/1.48 Arial;color:#152219}header{border-top:6px solid #22802e;color:#166729;padding-top:16px;font-weight:bold}h1{font-size:30pt;letter-spacing:-1.5px}h2{font-size:15pt;margin:24px 0 5px}p{margin:0}footer{margin-top:32px;padding-top:14px;border-top:1px solid #8a9e90;font-size:10pt}</style>
 <header>BuildMore · FER, Zagreb · 15.01. do 17.01.2027.</header><h1>Pravilnik natjecanja · nacrt</h1><h2>Sudjelovanje i predaja rada</h2>${body}
 <footer>Radna verzija za pregled · Organizator Jakov Jakovac · jjakovac01@gmail.com</footer></html>`);
  await page.pdf({
    path: "BuildMore-pravilnik-nacrt.pdf",
    format: "A4",
    margin: { top: "18mm", left: "20mm", right: "20mm", bottom: "18mm" },
  });
  await browser.close();
})();
