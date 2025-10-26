export class TeamSection {
  static render(data) {
    const teamMembers = this._extractTeamMembers(data);

    if (teamMembers.length === 0) {
      return `
        <div class="no-team-container">
          <div class="no-team-header">
            <div class="no-team-title">Build Your Team Map</div>
          </div>
          <div class="no-team-content">
            <p>Understand who works on what across your organization.</p>
            
            <div class="team-benefits">
              <div class="benefit">
                <span class="benefit-text">Find experts for code reviews</span>
              </div>
              <div class="benefit">
                <span class="benefit-text">Discover knowledge distribution</span>
              </div>
              <div class="benefit">
                <span class="benefit-text">Optimize team collaboration</span>
              </div>
            </div>

            <div class="setup-steps">
              <div class="step">
                <strong>1. Add team info</strong> to package.json files.
              </div>
              <div class="step">
                <strong>2. Ensure Git history</strong> has proper author info.
              </div>
              <div class="step">
                <strong>3. Re-run analysis</strong> to detect team members.
              </div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="team-header">
        <div class="team-count">${teamMembers.length} members</div>
      </div>
      <div class="team-grid">
        ${teamMembers
          .slice(0, 8)
          .map(
            (member) => `
            <div class="team-card">
              <div class="member-avatar">
                ${this._getAvatarInitials(member.name)}
              </div>
              <div class="member-details">
                <div class="member-name">${member.name}</div>
                <div class="member-role">${this._formatRole(member)}</div>
                ${
                  member.email
                    ? `<div class="member-email">
                         <span class="email-icon">✉️</span>${member.email}
                       </div>`
                    : ""
                }
                ${
                  member.expertise && member.expertise.length > 0
                    ? `<div class="member-expertise">
                         <div class="expertise-label">Skills</div>
                         <div class="expertise-tags">
                           ${member.expertise
                             .slice(0, 4)
                             .map(
                               (skill) => `
                             <span class="expertise-tag">${skill}</span>
                           `
                             )
                             .join("")}
                         </div>
                       </div>`
                    : ""
                }
                ${
                  member.projects && member.projects.length > 0
                    ? `<div class="member-projects">
                         <div class="projects-label">Active In</div>
                         <div class="projects-list">
                           ${member.projects
                             .slice(0, 3)
                             .map(
                               (project) => `
                             <span class="project-badge">${project}</span>
                           `
                             )
                             .join("")}
                           ${
                             member.projects.length > 3
                               ? `<span class="more-projects">+${
                                   member.projects.length - 3
                                 } more</span>`
                               : ""
                           }
                         </div>
                       </div>`
                    : ""
                }
              </div>
            </div>
        `
          )
          .join("")}
      </div>
      ${
        teamMembers.length > 8
          ? `<div class="team-show-more">+${
              teamMembers.length - 8
            } more team members</div>`
          : ""
      }
    `;
  }

  static _extractTeamMembers(data) {
    const teamMembers = new Map();

    if (data.team && Array.isArray(data.team)) {
      data.team.forEach((member) => {
        if (member.name && this._isValidDeveloperName(member.name)) {
          const key = member.name.toLowerCase();
          if (!teamMembers.has(key)) {
            teamMembers.set(key, {
              name: member.name,
              role: member.role || "Developer",
              email: member.email,
              expertise: member.expertise || [],
              projects: member.projects || [],
              source: "git-analysis",
            });
          }
        }
      });
    }

    data.projects?.forEach((project) => {
      if (project.team && Array.isArray(project.team)) {
        project.team.forEach((member) => {
          if (member.name && this._isValidDeveloperName(member.name)) {
            const key = member.name.toLowerCase();
            if (!teamMembers.has(key)) {
              teamMembers.set(key, {
                name: member.name,
                role: member.role || "Developer",
                email: member.email,
                expertise: [],
                projects: [project.name],
                source: "project-metadata",
              });
            } else {
              const existing = teamMembers.get(key);
              if (project.name && !existing.projects.includes(project.name)) {
                existing.projects.push(project.name);
              }
            }
          }
        });
      }
    });

    return Array.from(teamMembers.values());
  }

  static _isValidDeveloperName(name) {
    if (!name || typeof name !== "string") return false;

    const lowerName = name.toLowerCase().trim();

    const placeholderNames = [
      "alice developer",
      "bob engineer",
      "alice",
      "bob",
      "john doe",
      "jane smith",
      "john",
      "jane",
      "developer",
      "engineer",
      "user",
      "test",
      "example",
      "placeholder",
      "demo",
      "sample",
      "unknown",
      "anonymous",
    ];

    const invalidNames = [
      ".editorconfig",
      ".prettierrc",
      ".gitignore",
      "package.json",
      "tsconfig.json",
      "webpack.config",
      ".eslintrc",
      ".npmrc",
      "SECURITY.md",
      "README.md",
      "LICENSE",
      "CHANGELOG.md",
      ".github",
      ".vscode",
      ".dockerignore",
      ".js",
      ".ts",
      ".json",
      ".md",
      ".txt",
      ".yml",
      ".yaml",
      ".xml",
      ".html",
      ".css",
      "admin",
      "root",
      "system",
      "git",
      "node",
      "npm",
      "docker",
      "github",
      "actions",
      "ci",
      "cd",
      "build",
      "dist",
      "src",
      "public",
    ];

    const isPlaceholder = placeholderNames.some(
      (placeholder) =>
        lowerName === placeholder || lowerName.includes(placeholder)
    );

    if (isPlaceholder) return false;

    if (lowerName.includes(".") && !lowerName.includes("@")) {
      return false;
    }

    const isInvalid = invalidNames.some(
      (invalid) =>
        lowerName.includes(invalid.toLowerCase()) || lowerName === invalid
    );

    return !isInvalid && lowerName.length > 2 && lowerName.includes(" ");
  }

  static _formatRole(member) {
    if (member.role && member.role !== "Developer") return member.role;

    if (member.expertise && member.expertise.length > 0) {
      const expertise = member.expertise.join(",").toLowerCase();
      if (expertise.includes("frontend") && expertise.includes("backend")) {
        return "Full Stack Developer";
      } else if (expertise.includes("frontend")) {
        return "Frontend Developer";
      } else if (expertise.includes("backend")) {
        return "Backend Developer";
      } else if (expertise.includes("database")) {
        return "Database Engineer";
      } else if (expertise.includes("devops")) {
        return "DevOps Engineer";
      }
    }

    return "Software Developer";
  }

  static _getAvatarInitials(name) {
    return name
      .split(" ")
      .map((part) => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join("");
  }
}
