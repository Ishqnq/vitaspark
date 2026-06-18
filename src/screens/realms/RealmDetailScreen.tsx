/** Router for the four active realm detail screens (§7.7–7.10). */
import React from 'react';
import { Text } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/ui';
import { getRealm } from '../../data/realms';
import { RootStackParamList } from '../../navigation/types';
import { type } from '../../theme/theme';
import PhysicalDetail from './PhysicalDetail';
import EmotionalDetail from './EmotionalDetail';
import EnvironmentalDetail from './EnvironmentalDetail';
import DigitalDetail from './DigitalDetail';

export default function RealmDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Realm'>>();
  const { realmId } = route.params;
  const realm = getRealm(realmId);

  const body = () => {
    switch (realmId) {
      case 'physical':
        return <PhysicalDetail />;
      case 'emotional':
        return <EmotionalDetail />;
      case 'environmental':
        return <EnvironmentalDetail />;
      case 'digital':
        return <DigitalDetail />;
      default:
        return (
          <Card>
            <Text style={type.h3}>{realm.name}</Text>
            <Text style={type.bodyMuted}>This realm is coming soon.</Text>
          </Card>
        );
    }
  };

  return (
    <Screen title={`${realm.emoji} ${realm.name}`} showBack>
      {body()}
    </Screen>
  );
}
