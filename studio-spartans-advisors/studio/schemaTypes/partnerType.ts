import { defineField, defineType } from 'sanity'

// Filter tabs on the partners page. The site reads these exact values.
const PARTNER_CATEGORIES = [
  { title: 'Health', value: 'Health' },
  { title: 'F&B', value: 'F&B' },
  { title: 'Services', value: 'Services' },
]

export const partnerType = defineType({
  name: 'partner',
  title: 'Partner',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Partner Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'offer',
      title: 'Offer Summary',
      description: 'Short line shown on the card, e.g. "Up to 10% Off"',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      description:
        'The filter tab this partner appears under on the partners page. Services also covers retail partners that are not food or drink.',
      type: 'string',
      options: {
        list: PARTNER_CATEGORIES,
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo / Card Image',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'images',
      title: 'Gallery Images',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'companyProfile',
      title: 'Company Profile',
      type: 'text',
      rows: 5,
    }),
    defineField({
      name: 'spartansMembersEnjoy',
      title: 'SPARTANS Members Enjoy',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Media Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [
                  { title: 'Website', value: 'website' },
                  { title: 'Facebook', value: 'facebook' },
                  { title: 'Instagram', value: 'instagram' },
                  { title: 'WhatsApp', value: 'whatsapp' },
                  { title: 'YouTube', value: 'youtube' },
                  { title: 'TikTok', value: 'tiktok' },
                ],
              },
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
            }),
          ],
          preview: {
            select: { title: 'platform', subtitle: 'url' },
          },
        },
      ],
    }),
    defineField({
      name: 'termsAndConditions',
      title: 'Terms & Conditions',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'order',
      title: 'Sort Order',
      type: 'number',
      initialValue: 0,
    }),
  ],
  orderings: [
    { title: 'Sort Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'name', subtitle: 'offer', media: 'logo', category: 'category' },
    prepare({ title, subtitle, media, category }) {
      return { title, subtitle: category ? `${category} · ${subtitle ?? ''}` : subtitle, media }
    },
  },
})
