import React, {useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import { FlatList } from 'react-native';
import {MaterialIcons} from '@expo/vector-icons';
import {getItemDetails} from '../../util/api/item';
import { useLibrary } from '../../hooks/useLibrarySystemData';
import { useActiveLanguage } from '../../hooks/useLanguageData';
import {useQueryClient} from '@tanstack/react-query';
import {getTermFromDictionary} from '../../translations/TranslationService';
import { logDebugMessage, getErrorMessage } from '../../util/logging';
import { DisplayErrorAlertDialog } from '../../components/loadError';
import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { Icon } from '@/components/ui/icon';
import { HStack } from '@/components/ui/hstack';
import { Modal, ModalBody, ModalContent, ModalHeader } from '@/components/ui/modal';
import { Text } from '@/components/ui/text';

/*const CopyDetails = (props) => {
 const library = useLibrary();
 const [open, setOpen] = React.useState(false);
 const toggleModal = () => {
 setOpen(!open);
 };
 const [loading, setLoading] = React.useState(false);
 };*/

const ShowItemDetails = (props) => {
     const library = useLibrary();
     const language = useActiveLanguage();
     const queryClient = useQueryClient();
     const {
          data,
          title,
          id,
          format,
          libraryUrl,
          copyDetails,
          discoveryVersion
     } = props;
     const [showModal, setShowModal] = useState(false);
     const [details, setDetails] = React.useState('');
     const [shouldFetch, setShouldFetch] = React.useState(true);
     const loading = React.useCallback(() => setShouldFetch(true), []);
     const [errorDetails, setErrorDetails] = React.useState(null);
     const [showErrorDialog, setShowErrorDialog] = React.useState(false);

     let copies = copyDetails;

     if (discoveryVersion <= '22.12.01') {
          copies = Array.isArray(copyDetails)
               ? copyDetails.map((copy, index) => {
                    return {
                         id: index,
                         totalCopies: copy.totalCopies,
                         availableCopies: copy.availableCopies,
                         shelfLocation: copy.shelfLocation,
                         callNumber: copy.callNumber,
                    };
               })
               : [];
     }

     if (discoveryVersion <= '22.09.01') {
          React.useEffect(() => {
               if (!loading) {
                    return;
               }

               const loadItemDetails = async () => {
                    if (typeof id !== 'undefined' && format !== null) {
                         await getItemDetails(libraryUrl, id, format).then((response) => {
                              setShouldFetch(false);
                              setDetails(response.result);
                         });
                    }
               };
               loadItemDetails();
          }, [loading]);

          return (
              <SafeAreaView>
                   <Center>
                        <Button
                            onPress={() => {
                                 getItemDetails(libraryUrl, id, format).then((response) => {
                                      if(response.ok) {
                                           setDetails(response.data.result);
                                           setShowModal(true);
                                      } else {
                                           logDebugMessage("Error fetching items details for item ID: " + id);
                                           logDebugMessage(response);
                                           const error = getErrorMessage(response.code ?? 0, response.problem);
                                           setShowErrorDialog(true);
                                           setErrorDetails(error)
                                      }
                                 });
                            }}
                            variant="ghost"
                            size="sm"
                            action="secondary">
                            <HStack space="xs" style={{ alignItems: 'center' }}>
                                 <Icon as={MaterialIcons} name="location-pin" size="xs" style={{ marginRight: -4 }} />
                                 <ButtonText>{getTermFromDictionary(language, 'where_is_it')}</ButtonText>
                            </HStack>
                        </Button>

                        <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="full">
                             <ModalContent style={{ maxWidth: '90%' }}>
                                  <ModalHeader>
                                       <HStack style={{ alignItems: 'center' }}>
                                            <Icon as={MaterialIcons} name="location-pin" size="xs" style={{ marginTop: 2, paddingRight: 5 }}/>
                                            <Heading size="sm">{getTermFromDictionary(language, 'where_is_it')}</Heading>
                                       </HStack>
                                  </ModalHeader>
                                  <ModalBody>
                                       <FlatList data={details} keyExtractor={(item) => item.description} ListHeaderComponent={renderHeader()} renderItem={({item}) => renderCopyDetails(item)}/>
                                  </ModalBody>
                             </ModalContent>
                        </Modal>
                        {showErrorDialog && (
                             <DisplayErrorAlertDialog title={errorDetails.title} message={errorDetails.message} />
                        )}
                   </Center>
              </SafeAreaView>
          );
     } else {
          return (
              <SafeAreaView>
                   <Center>
                        <Button onPress={() => setShowModal(true)} variant="ghost" size="sm" action="secondary">
                            <HStack space="xs" style={{ alignItems: 'center' }}>
                                 <Icon as={MaterialIcons} name="location-pin" size="xs" style={{ marginRight: -4 }}/>
                                 <ButtonText>{getTermFromDictionary(language, 'where_is_it')}</ButtonText>
                            </HStack>
                        </Button>

                        <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="full">
                             <ModalContent style={{ maxWidth: '90%' }}>
                                  <ModalHeader>
                                       <HStack style={{ alignItems: 'center' }}>
                                            <Icon as={MaterialIcons} name="location-pin" size="xs" style={{ marginTop: 2, paddingRight: 5 }}/>
                                            <Heading size="sm">{getTermFromDictionary(language, 'where_is_it')}</Heading>
                                       </HStack>
                                  </ModalHeader>
                                  <ModalBody>
                                       <FlatList data={copies} ListHeaderComponent={renderHeader()} renderItem={({item}) => renderCopyDetails(item)} keyExtractor={(item, index) => index.toString()}/>
                                  </ModalBody>
                             </ModalContent>
                        </Modal>
                   </Center>
              </SafeAreaView>
          );
     }
};

const renderHeader = () => {
    const language = useActiveLanguage();
     return (
         <HStack space="md" style={{ justifyContent: 'space-between', paddingBottom: 8 }}>
              <Text bold size="xs" style={{ width: '30%' }}>
                  {getTermFromDictionary(language, 'available_copies')}
              </Text>
              <Text bold size="xs" style={{ width: '30%' }}>
                  {getTermFromDictionary(language, 'location')}
              </Text>
              <Text bold size="xs" style={{ width: '30%' }}>
                  {getTermFromDictionary(language, 'call_num')}
              </Text>
         </HStack>
     );
};

const renderCopyDetails = (item) => {
     return (
         <HStack space="md" style={{ justifyContent: 'space-between' }}>
              <Text size="xs" style={{ width: '30%' }}>
                   {item.availableCopies} of {item.totalCopies}
              </Text>
              <Text size="xs" style={{ width: '30%' }}>
                   {item.shelfLocation}
              </Text>
              <Text size="xs" style={{ width: '30%' }}>
                   {item.callNumber}
              </Text>
         </HStack>
     );
};

export default ShowItemDetails;
