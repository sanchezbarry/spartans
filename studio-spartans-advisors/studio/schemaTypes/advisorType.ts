import {defineType, defineField} from 'sanity'

// Profile URLs are /advisor/<slug>, e.g. /advisor/assuredbydovanson. The site derives the
// advisor's short key (e.g. "dovanson") by removing the "assuredby" prefix.
const SLUG_PREFIX = 'assuredby'
const SLUG_PATTERN = /^assuredby[a-z0-9]+$/

export const advisorType = defineType({
  name: 'advisor',
  title: 'Advisor',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      description: 'Shown on the team page and the profile, e.g. Lim Shearn Chong.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'shortName',
      title: 'Short Name',
      type: 'string',
      description:
        'Optional. Used in buttons such as “Meet Shearn” and “Ask Shearn” and on the home page line-up. Leave empty to use the first word of the full name.',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description:
        'The profile address: spartansadvisors.com/advisor/<slug>. Use “assuredby” followed by the short name in lowercase, e.g. assuredbydovanson. Press Generate to fill it in. Changing it later breaks links that people have shared.',
      options: {
        source: (doc) => {
          const shortName = typeof doc.shortName === 'string' ? doc.shortName.trim() : ''
          const name = typeof doc.name === 'string' ? doc.name.trim() : ''
          return shortName || name.split(/\s+/)[0] || ''
        },
        slugify: (input) => SLUG_PREFIX + input.toLowerCase().replace(/[^a-z0-9]/g, ''),
        maxLength: 60,
      },
      validation: (Rule) =>
        Rule.required().custom((value) => {
          const current = value?.current
          if (!current) return true // "required" reports the missing value
          return SLUG_PATTERN.test(current)
            ? true
            : 'Use “assuredby” followed by lowercase letters or digits only, e.g. assuredbydovanson.'
        }),
    }),
    defineField({
      name: 'title',
      title: 'Job Title',
      type: 'string',
      description:
        'The advisor’s role, e.g. Financial Services Consultant. Shown on the portrait on the team page and on the profile.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'specialty',
      title: 'Specialty',
      type: 'string',
      description:
        'Focus area, shown under the story on the team page, e.g. Retirement & CPF Planning.',
    }),
    defineField({
      name: 'photo',
      title: 'Profile Photo',
      type: 'image',
      description:
        'Portrait in 2:3 format, ideally 800 × 1200 px or larger, with the face in the upper third. Required: the team page cannot show an advisor without a photo.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description:
            'Describes the photo for people who use screen readers. Leave empty to use the advisor’s full name.',
        }),
      ],
      validation: (Rule) => Rule.required().assetRequired(),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description:
        'Position in the advisor line-up on the home and team pages. 1 is shown first. Advisors with the same number are sorted by name.',
      validation: (Rule) => Rule.required().integer().min(1),
    }),
    defineField({
      name: 'headline',
      title: 'Headline',
      type: 'string',
      description:
        'The short line under the name on the team page, e.g. “The strength of the team”. Write it without quotation marks.',
      validation: (Rule) =>
        Rule.required().warning('The team page shows a headline under the advisor’s name.'),
    }),
    defineField({
      name: 'story',
      title: 'Story',
      type: 'text',
      rows: 4,
      description:
        'Two or three sentences about the advisor, shown on the team page under the headline. The longer Bio below appears on the full profile.',
      validation: (Rule) =>
        Rule.required().warning('The team page shows a short story under the headline.'),
    }),
    defineField({
      name: 'question',
      title: 'Question',
      type: 'string',
      description:
        'A question a client might bring to this advisor, shown on the team page as “A question for <short name>”. Write it without quotation marks, e.g. How do we decide what to save for first?',
      validation: (Rule) =>
        Rule.required().warning('The team page shows a question for each advisor.'),
    }),
    defineField({
      name: 'accentHue',
      title: 'Accent Colour (Hue)',
      type: 'number',
      description:
        'The accent colour of this advisor’s team page, as a hue from 0 to 360: 0 red, 35 amber, 120 green, 180 teal, 210 blue, 280 violet, 340 pink. Leave empty to use blue (210).',
      validation: (Rule) => Rule.integer().min(0).max(360),
    }),
    defineField({
      name: 'bio',
      title: 'Bio',
      type: 'text',
      rows: 6,
      description: 'The advisor’s full story, shown on their profile page.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'quote',
      title: 'Personal Quote',
      type: 'string',
      description: 'Shown on the profile page, e.g. “Mission before Commission.”',
    }),
    defineField({
      name: 'credentials',
      title: 'Credentials / Badges',
      type: 'array',
      of: [{type: 'string'}],
      description: 'e.g. AIA Elite, Premier Consultant',
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      description:
        'Used by the Email button on the profile and included in coffee enquiries sent to this advisor.',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
      description: 'Used by the Call button on the profile, e.g. +65 9385 0207.',
    }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp Link',
      type: 'url',
      description:
        'Used by the WhatsApp button on the profile, e.g. https://api.whatsapp.com/send?phone=6512345678',
    }),
    defineField({
      name: 'rating',
      title: 'Rating',
      type: 'number',
      description: 'Average client rating from 0 to 5.',
      validation: (Rule) => Rule.min(0).max(5),
    }),
    defineField({
      name: 'clients',
      title: 'Clients Count',
      type: 'number',
      description: 'Shown as "X+ clients"',
    }),
  ],

  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
    {
      title: 'Name A–Z',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
  ],

  preview: {
    select: {
      title: 'name',
      subtitle: 'title',
      media: 'photo',
      order: 'order',
    },
    prepare({title, subtitle, media, order}) {
      return {
        title,
        subtitle: typeof order === 'number' ? `${order}. ${subtitle ?? ''}` : subtitle,
        media,
      }
    },
  },
})
