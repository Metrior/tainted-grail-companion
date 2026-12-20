import { buildPlaceholderCampaign } from './placeholder'
import { assetUrl } from '../utils/assetUrl'

export const kingsOfRuin = buildPlaceholderCampaign({
  id: 'kings-of-ruin',
  order: 5,
  title: 'Kings of Ruin',
  kind: 'Standalone campaign',
  description: 'A standalone saga of fallen kings and the ruin they left behind.',
  cover: assetUrl('images/covers/kings-of-ruin.jpg'),
  accent: '#3e3a52',
  firstLocationNumber: 501,
  layout: ['####....', '######..', '########', '..######', '....####'],
  alternatives: { 505: ['A'], 518: ['A', 'B'] },
  secretsCount: 40,
  charactersCount: 4,
})
