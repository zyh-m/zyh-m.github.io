---
layout: archive
title: "CV"
permalink: /cv/
author_profile: true
profile_layout: true
redirect_from:
  - /resume
---

{% include base_path %}
---

## 🎓 Education

- **Ph.D. in Construction Management**, *National University of Singapore*, 2024  
- **B.Eng. in Civil Engineering**, *Hohai University*, 2017  

---

## 🧑‍🏫 Professional Appointments

- **Research Fellow**, Singapore Institute of Technology | National University of Singapore (May 2026 – Present)<br>
  Lead applied research and technical development in BIM-based digital twins and automated infrastructure monitoring.
- **Research Fellow**, National University of Singapore (Jan 2026 – May 2026)<br>
  Contributed to research direction and system conceptualisation for integrated robotic construction.
- **Research Fellow**, National University of Singapore (Jan 2024 – Jul 2025)<br>
  Conducted research on smart infrastructure monitoring and sensing, including research scoping, proposal development and technical implementation.
- **Teaching Assistant**, National University of Singapore (Jan 2019 – Jul 2022)  
  Supported tutorials, laboratory instruction, assessment and student mentoring.

---

## 🛠 Skills

- **BIM & Digital Construction**: Revit, IFC / Open BIM, Autodesk Platform Services, rule-based compliance checking
- **Programming**: Python, MATLAB, R, SQL
- **Machine Learning & AI**: PyTorch, TensorFlow, scikit-learn, few-shot learning, deep learning, LLM / agent frameworks
- **Sensing & Spatial Data**: Distributed Acoustic Sensing (DAS), WiFi positioning, vibration sensing, GIS
- **Languages**: Mandarin (native), English (professional)

---

## 📚 Selected Publications
<ul>
{% for post in site.publications reversed %}
  <li>
    <a href="{{ base_path }}{{ post.url }}">{{ post.title }}</a><br/>
    {% if post.citation %}
      <small>{{ post.citation | markdownify | strip_html | escape_once }}</small>
    {% endif %}
  </li>
{% endfor %}
</ul>

---

## 🎤 Talks & Presentations
<ul>
{% for post in site.talks reversed %}
  <li>
    <a href="{{ base_path }}{{ post.url }}">{{ post.title }}</a><br/>
    {% if post.venue %}
      <small>{{ post.type }} at {{ post.venue }}, {{ post.location }}</small>
    {% endif %}
  </li>
{% endfor %}
</ul>
---

## 👨‍🏫 Teaching Experience

Teaching contributions span undergraduate and postgraduate civil engineering and construction management, including materials preparation, tutorials, laboratory instruction, project guidance and assessment. Student supervision includes undergraduate and MSc projects and PhD co-supervision.

<ul>
{% for post in site.teaching reversed %}
  <li>
    <a href="{{ base_path }}{{ post.url }}">{{ post.title }}</a>
  </li>
{% endfor %}
</ul>

---

## 🤝 Service & Leadership

- Member, ASCE Technical Council on Computing and IT – VIMS Committee  
- Member, ASCE Technical Council on Computing and IT – DSA Committee  
- Organising Committee Member, ISARC 2026 & International Group for Lean Construction (IGLC), NUS Singapore (2026)
- Peer Staff Supporter, National University of Singapore (Feb 2025 – Present)

---

## 🏆 Honors and Awards

- NUS Research Scholarship, National University of Singapore (2019–2023)
- Top 10% of Accepted Papers, ASCE International Conference on Computing in Civil Engineering (i3CE), 2021

---

## Industry Experience

- **AI Leader**, BETEKK, Singapore (Aug 2025 – Present): technical consultancy and AI strategy for sensing, automation and intelligent infrastructure.
- **Intern**, novaCITYNETS Pte. Ltd., Singapore (Jul–Aug 2019): evaluation and improvement of conceptual graph implementation for BIM-based rule checking.

---

## Selected Research Funding

- **National GRIP Programme**, National Research Foundation, Singapore — Co-applicant / AI Leader; programme funding: SGD 250,000.
- **Coastal Protection and Flood Management Research Programme**, PUB, Singapore (Jul 2024) — Research Fellow / Proposal Development Contributor; Focus Area 2, Smart Structural Health Monitoring for Coastal Infrastructure; programme funding: SGD 3,000,000.
