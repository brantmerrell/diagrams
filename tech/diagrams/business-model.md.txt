# Diagrams Business Model

[business-model.d2](./business-model.d2)

Contents:

* [Added Value](#added-value)
* [Monetization](#monetization)
    - [Self-support phase](#self-support-phase)
    - [Individual subscription](#individual-subscription)
    - [Team subscription](#team-subscription)
* [Scaling](#scaling)
    - [Core Content](#core-content)
    - [Content Management](#content-management)
    - [User Management](#user-management)
* [Roadmap](#roadmap)
    - [Assisting the Superuser](#assisting-the-superuser)
    - [Assisting the Technical Team](#assisting-the-technical-team)
    - [Assisting the Technical Organization](#assisting-the-technical-organization)
    - [Assisting the Non-Technical Organization](#assisting-the-non-technical-organization)

## Added Value

Diagrams viewer is meant to provide an environment in which human intuition can thrive while processing information.  

One of the reasons this is so necessary is that AI and the internet provide information to process at increasingly high speeds, which creates a need for tools to assist. 

```render d2
...@"business-model.d2".steps.overload
_markdown: null
```

So diagrams provide an environment for absorbing this:

```render d2
...@"business-model.d2".steps.environment
_markdown: null
```

The most immediately applicable business model for diagrams starts as a documentation mechanism allowing a developer to collaborate effectively with agents:

* The viewer provides visibility about the information provided by agents
    - Developers can identify issues with agent plans
    - Cause-effect, correlation, and other node-to-node relationships are surfaced
    - Over-engineered systems become visibly apparent
* The MCP tools provide clear, token-efficient documentation and navigation for agents
    - tools use pointers.yaml to efficiently determine the most relevant documentation

As the app matures, it becomes ready for an interactive audience, still requiring an architect or forward-deployed engineer to drive, but will be able to keep up with the process of planning and brainstorming:

```render d2
...@"business-model.d2".steps.forward
_markdown: null
```

The next level of maturity will be capable of collaboration. So it'll have roles-based edit & read access to particular diagrams.

## Monetization

### Self-support phase

The diagrams app currently justifies itself financially by supporting its author's efforts as a software engineer.

```render d2
**.style.text-transform: none
vars: {
  d2-config: {
    layout-engine: elk
    theme-id: 100
    dark-theme-id: 201
  }
}
classes: @"../../classes"
classes: @"../../tags"
...@"workflow.d2".layers.1_superuser
```

First development workflow phase: Agent assists
* **1a) query**: read the task
* **1b) write**: add the task to core content (diagrams, markdown)
* **render**: app renders to viewer

Second development workflow phase: User iteratively improves the logic
* **2a) inspect**: observe the rendered content
* **2b) edit**: style and amend the content

Third development workflow phase: Agent performs the task
* **3a) perform**: perform the task

Other aspects of the software development workflow, such as code review by other team members, are not included here but are implicit. 

More will be said about this at [workflow.md](./workflow.md), but for the purposes of app monetization, suffice to say that this stage builds _Core Content_, including:

* Inheritance patterns for diagrams
* Markdown instructions for agents
* Sorting diagrams from prose

See the [Roadmap](#roadmap) table for how this phase maps to scaling.

### Individual subscription

Individual subscriptions will purchase AI integration and help desk support. 

### Team subscription

Enterprise subscriptions will purchase the same as personal subscriptions, but with automated AI responses to activities in Jira and Github, as well as proactive AI suggestions based on content. 

## Scaling

### Core Content

Building quality Core Content is crucial in building an environment that does not overwhelm the user. Agents are eager to provide enormous amounts of information, and this can clutter the diagrams environment beyond any pragmatic usage, which defeats the purpose of the diagrams environment. If the Core Content can provide a high-quality sample of what information is useful and what formatting is readable, then agents can use the sample to add to content management buckets cleanly and coherently.

### Content Management

The Content Management phase integrates the diagrams application with applications such as Dropbox, Google Drive, and Microsoft OneDrive. 

So after logging into Google Drive, the user should be able to view and edit diagrams and markdown files through the renderer which are stored in Google Drive. 

### User Management

Once the integration is implemented with Content Managers, the process of managing users can rely on Content Managers. 

For example, a team that uses Google Drive can access a shared Drive folder through the Diagrams Renderer. Google handles much of the burden of authorization and authentication.

## Roadmap

Scaling describes what the app can do. The roadmap describes who it serves as those capabilities mature. Each phase leans on a scaling level and a monetization tier:

| Roadmap phase | Scaling level it needs | Monetization |
|---|---|---|
| Superuser | Core Content | Self-support |
| Technical Team | Content Management | Individual subscription |
| Technical Organization | User Management | Team subscription |
| Non-Technical Organization | not yet scoped | not yet scoped |

### Assisting the Superuser

As the developer of the diagrams app, the author is the primary superuser. Changes to the app at this stage are geared towards making it more usable for the author, in the hope that this correlates with usability for additional users in the future.  

### Assisting the Technical Team

Development focuses on features that make the app usable for teams, such as setting an agent to kick off updates when PRs are opened or merged, or when Jira tasks are tagged in a certain way. 

### Assisting the Technical Organization

Development focuses on usability for a multi-team, multi-project organization. For example, team members' access to documentation could depend on permissions defined in Google Drive or Microsoft Teams (see [User Management](#user-management)). 

This phase will also be geared towards various roles, such as architect or manager. While a "technical team" implies people who can be expected to clone and run the app locally, an architect or manager would expect to be able to work with the app entirely from a web page. So a chatbot that can answer questions about documentation and open PRs for the diagram would be an important feature here.

### Assisting the Non-Technical Organization

Assisting a non-technical organization such as a school will come with its own set of challenges. 

## Integration with Corpus Code

## See Also

[Corpus Code business model](../corpus-code/business-model.md)
