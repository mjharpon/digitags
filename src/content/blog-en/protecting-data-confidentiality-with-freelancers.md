---
title: "Freelancers and data confidentiality: contracts, access and GDPR"
description: "Data confidentiality with freelancers: NDAs, GDPR data processing agreements, access management and offboarding. The guide to protecting your company."
date: 2023-04-21
updated: 2026-12-07
tags: [tech-et-data, freelancer]
image: "/uploads/blog/proteger-la-confidentialite-des-donnees-de-votre-entreprise-lorsque-vous-travaillez-avec-des-freelances-cover.webp"
faq:
  - q: "Should a freelancer sign an NDA, even for a short engagement?"
    a: "Yes. Even on an engagement of a few days, a freelancer may see your technical architecture, your roadmap or customer data. A non-disclosure agreement is quick to sign and protects you: have it signed before you send the detailed brief."
  - q: "Is a freelancer who handles our customer data subject to the GDPR?"
    a: "Yes. As soon as they process personal data on your behalf, they are a processor under the GDPR and you remain the controller. You therefore need to sign a data processing agreement with them, setting out their obligations on security, confidentiality and incident notification."
  - q: "What should you do if a freelancer refuses to sign a confidentiality clause?"
    a: "Treat it as a red flag. A confidentiality clause is a standard safeguard in any digital engagement. A refusal shows either a lack of awareness of the stakes or a wish to keep a free hand. Either way, it's better to turn to another profile."
  - q: "How do you work with a freelancer who also works for competitors?"
    a: "It's common in specialist fields. Use a reinforced confidentiality clause that forbids any reuse of your information, code or data for other clients, limit their access strictly to the scope of the engagement, and only share your overall strategy if their work requires it."
---

Bringing in a freelancer lets you move fast on a tech, data or marketing project without growing your teams. But as soon as an external contractor accesses your systems, your code or your customer data, confidentiality becomes a central issue. A leak, an oversight or a forgotten access can be costly, both for your reputation and for compliance.

The good news: security and agility aren't at odds. With a clear contract, a few technical reflexes and a rigorous organisation, you can open your projects to external experts while keeping control of your information. Here's how.

## Why the issue is different with a freelancer

A freelancer works for a limited period, often remotely, with their own tools. They work for several clients and don't necessarily follow your internal processes. The most common risks:

- **Accidental exposure**: a poorly protected laptop, public Wi-Fi, a badly configured personal cloud storage account.
- **Access that outlives the engagement**, simply forgotten on the client side.
- **Reuse of information** for other clients, sometimes competitors, for lack of a clear clause.
- **An attack targeting the freelancer**, using their access as a way into your systems.

> **Read also:** [Why work with a freelance developer?](/en/blog/why-work-with-a-freelance-developer)

## What the GDPR says: you remain responsible

The GDPR makes no distinction between an employee and a freelancer. As soon as a contractor processes personal data on your behalf (customer emails, HR data, prospects), they are a **processor** under the regulation, and your company remains the controller.

In practice, you must be able to show that you governed access to the data: contract, confidentiality, access management, traceability. In case of breach, fines can reach 4% of annual worldwide turnover. And beyond fines, a leak undermines the trust of your customers and partners.

## The clauses to include in the contract

Before granting any access, the contract sets the rules. No need for a legal tome, but some clauses are essential. For the rest of the framework (scope, price, termination), see our guide to the [freelance contract](/en/blog/freelance-contract).

### The non-disclosure agreement (NDA) and confidentiality clause

All information exchanged during the engagement stays confidential, during and after the collaboration. A good agreement specifies what is covered (documents, data, code, business information), the exceptions (information already public), how long the obligation lasts after the engagement and the consequences of a breach. Have it signed before you send the detailed brief.

### The GDPR data processing agreement

If the freelancer processes personal data, a data processing agreement (DPA) is mandatory. It describes the data concerned, the security measures, the obligation to notify you of any incident without delay, and what happens to the data at the end of the engagement: return or deletion.

### Security obligations

Write down your requirements in black and white: data encryption, approved tools, two-factor authentication, a ban on storing your files in personal spaces, the procedure in case of an incident.

### Intellectual property

Without a written assignment of rights, the freelancer remains, as a rule, the owner of the rights to what they produce, including code. Make sure the deliverables, developments and documentation produced during the engagement are assigned to you. This is essential if you want to evolve the project with another team, raise funds or sell your product.

### Non-solicitation rather than non-compete

An overly broad non-compete clause is hard to justify with an independent contractor and may be challenged. To protect your information, solid confidentiality, a non-solicitation clause (covering your clients or your staff) and a ban on using your contacts for other purposes are often more effective.

## Good technical practices

The contract isn't enough: you also need to limit, technically, what an incident could expose. Without making your freelancer's life harder.

### The principle of least privilege

Grant only the access the engagement requires. A developer working on an API doesn't need the full customer database or the production servers. Create dedicated, named accounts with limited rights: access only to the relevant repositories on GitHub or GitLab, segmented roles on your cloud environments (AWS, Azure, GCP).

### Strong authentication and password management

Turn on two-factor authentication for every critical tool: code, cloud, project management, VPN. Share credentials through a team password manager, never in plain text by email or chat.

### Isolated environments

Have your freelancers work on development or staging environments separate from production, with anonymised or dummy data where possible. Production access should remain the exception, justified and logged. For remote connections, a VPN lets you log access and cut it off instantly.

### Encrypted exchanges

Sensitive files go through an encrypted, password-protected sharing service, not as email attachments. Database connections use encrypted links. And if data must be stored temporarily on the freelancer's side, require full-disk encryption.

## Organising the collaboration in four steps

### 1. Contractual framing

Sign the NDA and confidentiality clauses before any sensitive exchange, and define the GDPR obligations and security requirements.

### 2. Secure onboarding

Open only the access needed, turn on two-factor authentication and give a short briefing on your rules: approved tools, forbidden practices, who to contact in case of doubt. A good-practice document shared on day one avoids unpleasant surprises. Our guide to [freelance onboarding](/en/blog/freelance-onboarding) covers this step in detail.

### 3. Traceable collaboration

Turn on activity logs on critical systems so you know who did what, and when. Regularly review the external accounts that are still active and deactivate those no longer needed. Progress meetings are also a chance to remind everyone of their commitments.

### 4. Complete offboarding

At the end of the engagement, apply a strict checklist: revoke all access (VPN, cloud, tools, code repositories), change shared passwords, have the data stored on the freelancer's side returned or deleted with written confirmation, and archive the logs. Don't rely on goodwill alone: even the best freelancer can forget a file on their hard drive.

## Choosing a freelancer who takes security seriously

Some signals are reassuring:

- **Certifications or training** in security or data protection (ISO 27001, CISSP, GDPR training). Not an absolute guarantee, but a good sign.
- **Verifiable references**, ideally in demanding sectors (healthcare, finance, HR), where compliance rules are already familiar.
- **Transparency about their methods**: they can explain how they protect their workstation (updates, firewall, encryption, backups).
- **Ready acceptance of your requirements**: they suggest an NDA themselves and accept two-factor authentication and isolated environments. If they find it "too complicated", move on.

To check the rest of their skills, see our [method for evaluating a tech freelancer](/en/blog/how-to-evaluate-a-tech-freelancer).

## A secure framework from day one with digitags

At digitags, we help executives and tech teams structure their freelance engagements, from contracting to day-to-day good practice. For each need, we qualify freelancers from the network against your context, which lets us put forward profiles used to demanding environments.

Looking for a freelance [DevOps engineer](/en/roles/freelance-devops-engineer), [tech lead](/en/roles/freelance-tech-lead) or [data engineer](/en/roles/freelance-data-engineer)? Explore our [Tech & Data](/en/tech-and-data) expertise or [tell us about your project](/en/contact).
