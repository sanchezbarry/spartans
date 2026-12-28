import {createElement, Fragment} from 'react'
import {defineType, defineField, defineArrayMember, type StringInputProps} from 'sanity'

const EVENT_TYPES = [
  {title: 'Coffee Session', value: 'coffee-session'},
  {title: 'Workshop', value: 'workshop'},
  {title: 'Webinar', value: 'webinar'},
  {title: 'Talk', value: 'talk'},
  {title: 'Seminar', value: 'seminar'},
  {title: 'Networking', value: 'networking'},
]

// Suggested kinds for the events page. Editors can also type a new one.
const EVENT_KINDS = ['Families', 'Wellness', 'Celebrations', 'Talks']
const KIND_SUGGESTIONS_ID = 'event-kind-suggestions'

// The standard text input plus a <datalist>, so the browser offers the suggested kinds
// while still accepting any other text.
function EventKindInput(props: StringInputProps) {
  const elementProps = {
    ...props.elementProps,
    list: KIND_SUGGESTIONS_ID,
  } as StringInputProps['elementProps']
  return createElement(
    Fragment,
    null,
    props.renderDefault({...props, elementProps}),
    createElement(
      'datalist',
      {id: KIND_SUGGESTIONS_ID},
      EVENT_KINDS.map((kind) => createElement('option', {key: kind, value: kind})),
    ),
  )
}

const INSTAGRAM_REEL = /^https:\/\/(?:www\.)?instagram\.com\/reel\/[A-Za-z0-9_-]+\/?(?:\?.*)?$/i

export const eventType = defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      description: 'A sentence or two about the event, shown with it on the events page.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      description:
        'The day of the event. The events page groups events by year and shows the month, e.g. June 2026.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Kind',
      type: 'string',
      description: `Shown with the date on the events page, e.g. “June 2026 / Families”. Choose a suggestion (${EVENT_KINDS.join(', ')}) or type a new kind.`,
      components: {input: EventKindInput},
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'cover',
      title: 'Cover Image',
      type: 'image',
      description:
        'The main photo for this event on the events page. Landscape photos work best. Set the hotspot to keep the important part in view when the photo is cropped.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description:
            'Describes the photo for people who use screen readers, e.g. “Children at the Christmas carnival lucky draw”. Leave empty to use the event title.',
        }),
      ],
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      description:
        'More photos from the event, shown one at a time in the event story in this order. Drag to reorder.',
      options: {layout: 'grid'},
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              description:
                'Describes the photo for people who use screen readers. Leave empty to use “<event title> photo <number>”.',
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
              description: 'Optional. A short line shown with the photo.',
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'reelUrl',
      title: 'Instagram Reel URL',
      type: 'url',
      description:
        'Optional. A link to one Instagram Reel about this event, e.g. https://www.instagram.com/reel/ABC123/. Adds a “Watch Reel” link.',
      validation: (Rule) => [
        Rule.uri({scheme: ['https']}),
        Rule.custom((url) =>
          !url || INSTAGRAM_REEL.test(url)
            ? true
            : 'This doesn’t look like a link to a single Instagram Reel.',
        ).warning(),
      ],
    }),
    defineField({
      name: 'time',
      title: 'Time',
      type: 'string',
      description: 'Optional, e.g. 2:00 PM – 4:30 PM',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      description:
        'Optional, e.g. The Coffee Academics, Tampines Mall  or  Online (Zoom)',
    }),
    defineField({
      name: 'type',
      title: 'Event Type',
      type: 'string',
      description: 'Used by the event cards on the current site. The redesigned site shows Kind instead.',
      options: {
        list: EVENT_TYPES,
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'isFree',
      title: 'Free Event',
      type: 'boolean',
      initialValue: true,
      description: 'Displays a "Free" or "Paid" pill on the card',
    }),
    defineField({
      name: 'registerUrl',
      title: 'Register URL',
      type: 'url',
      description: 'Optional. If provided, a Register button appears on the card.',
    }),
  ],

  orderings: [
    {
      title: 'Date (Soonest First)',
      name: 'dateAsc',
      by: [{field: 'date', direction: 'asc'}],
    },
    {
      title: 'Date (Latest First)',
      name: 'dateDesc',
      by: [{field: 'date', direction: 'desc'}],
    },
  ],

  preview: {
    select: {
      title: 'title',
      subtitle: 'date',
      kind: 'kind',
      media: 'cover',
    },
    prepare({title, subtitle, kind, media}) {
      const date = subtitle
        ? new Date(subtitle + 'T00:00:00').toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : 'No date set'
      return {
        title,
        subtitle: kind ? `${date} · ${kind}` : date,
        media,
      }
    },
  },
})
