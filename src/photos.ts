// Fotografije sa Unsplash-a (besplatna Unsplash licenca). Izvori su u README.md.
import type { ImageSourcePropType } from 'react-native';
import type { PhotoKey } from './brief';
export const PHOTOS: Record<PhotoKey, ImageSourcePropType> = {
  vedro_dan: require('../assets/photos/vedro_dan.jpg'), vedro_zora: require('../assets/photos/vedro_zora.jpg'), vedro_noc: require('../assets/photos/vedro_noc.jpg'),
  oblacno_dan: require('../assets/photos/oblacno_dan.jpg'), oblacno_noc: require('../assets/photos/oblacno_noc.jpg'), magla: require('../assets/photos/magla.jpg'),
  kisa_dan: require('../assets/photos/kisa_dan.jpg'), kisa_noc: require('../assets/photos/kisa_noc.jpg'),
  sneg_dan: require('../assets/photos/sneg_dan.jpg'), sneg_noc: require('../assets/photos/sneg_noc.jpg'), grom: require('../assets/photos/grom.jpg'),
};
