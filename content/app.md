# About the diagrams app

The tricky thing about explaining _why_ to create and use declarative diagramming is that there is such an abundance of reasons. The process of describing one reason causes the speaker/writer and listener/reader to forget the other ones.

Among other reasons, this communication challenge is because language is 1-dimensional, which is its own reason to add a second dimension via diagramming. Language is based on the hypothesis that the listener/reader will coil a chain of words into an image, concept, or set of relationships resembling what the speaker/writer meant.  

The metaphor of [the blind men and the elephant](https://en.wikipedia.org/wiki/Blind_men_and_an_elephant) is a well-known illustration of this dilemma.

![blind_men_elephant](https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Blind_men_and_elephant4.jpg/250px-Blind_men_and_elephant4.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail)

Of course, it applies equally to those of us who can see, because so many topics do not offer a visual depiction of what they are. 

It's significant work to get a declarative diagram to resemble an elephant. However, if we are unable to see the elephant, even something as crude as the following can help us start to discuss the elephant with each other:

```render d2
direction: right
vars: @"vars.d2"
vars: {d2-config.dark-theme-id: 200; d2-config.theme-id: 105}
trunk: {
  note: |md
    * snake? tentacle?
  |
}
mouth: {
  note: |md
    * Jerry found a tooth
  |
}
tusk: {
  note: |md
    * tooth? horn?
    * multiple?
  |
}

head
body
feet: {
  list: |md
    * front-right
    * front-left
    * back-right
    * back-left
  |
}
trunk -- head
tusks -- head
mouth -- head
head -- body
head -- tusk
body -- feet
body -- tail
```

With this diagram as a visual aid, we might not know what a trunk is, but we at least know it's different from a tail. And perhaps more importantly, it's easy to amend the diagram by modifying the declarative code.

Diagramming cannot _replace_ verbal communication, but it can _structure_ it, and provide an important additional dimension around which we can think.

Much of what we think about as visibility, objectivity, or analysis is actually the process of excluding what we see. 

<!--For example, consider -->

