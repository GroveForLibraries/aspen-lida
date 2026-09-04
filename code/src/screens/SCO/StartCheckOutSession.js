import React from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserState, useAccounts } from '../../hooks/useUserData';
import { getTermFromDictionary } from '../../translations/TranslationService';
import { navigateStack } from '../../helpers/RootNavigator';
import { useNavigation, useRoute } from '@react-navigation/native';
import {logDebugMessage} from "../../util/logging";
import { useActiveLanguage } from '../../hooks/useLanguageData';
import { useTheme } from '../../themes/theme';
import { AlertDialog, AlertDialogBackdrop, AlertDialogBody, AlertDialogContent, AlertDialogFooter, AlertDialogHeader } from '@/components/ui/alert-dialog';
import { Box } from '@/components/ui/box';
import { ThemedButton as Button, ThemedButtonText as ButtonText } from '../../components/themed/ThemedButton';
import { ButtonGroup } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { FormControl, FormControlLabel, FormControlLabelText } from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { ThemedSelect as Select, ThemedSelectBackdrop as SelectBackdrop, ThemedSelectContent as SelectContent, ThemedSelectDragIndicator as SelectDragIndicator, ThemedSelectDragIndicatorWrapper as SelectDragIndicatorWrapper, ThemedSelectInput as SelectInput, ThemedSelectItem as SelectItem, ThemedSelectPortal as SelectPortal, ThemedSelectScrollView as SelectScrollView, ThemedSelectTrigger as SelectTrigger } from '../../components/themed/ThemedSelect';

/**
 * StartCheckOutSession component that displays an alert dialog for starting a new checkout session. It allows the user to select an account and either start a new session or cancel and go back home.
 * @returns {React.JSX.Element}
 * @constructor
 */
export const StartCheckOutSession = () => {
     const navigation = useNavigation();
     const language = useActiveLanguage();
     const { data: userState } = useUserState();
     const user = userState?.user ?? {};
     const { data: accounts } = useAccounts();
     const { textColor, colorMode, uiColors, runtimeColors } = useTheme();
     const insets = useSafeAreaInsets();

     let startNew = useRoute().params?.startNew ?? false;

     const [isOpen, setIsOpen] = React.useState(useRoute().params?.startNew ?? true);
     const cancelRef = React.useRef(null);

     const [activeAccount, setActiveAccount] = React.useState(user.ils_barcode ?? user.cat_username);
     const availableAccounts = Object.values(accounts ?? {});

     React.useLayoutEffect(() => {
          navigation.setOptions({
               headerLeft: () => <Box /> });
     }, [navigation]);

     React.useEffect(() => {
          const startNewSession = navigation.addListener('focus', () => {
               if (startNew) {
                    setActiveAccount(user.ils_barcode ?? user.cat_username);
                    setIsOpen(true);
               }
          });

          return startNewSession;
     }, [navigation, startNew]);

     const GoBackHome = () => {
          setIsOpen(false);
          navigateStack('BrowseTab', 'HomeScreen', {});
     };

     const StartNewSession = () => {
          setIsOpen(false);
          navigateStack('SelfCheckTab', 'SelfCheckOut', {
               activeAccount: activeAccount });
     };

     /*useFocusEffect(
          React.useCallback(() => {
               const resubscribe = () => {
                    if (!isOpen) {
                         setIsOpen(true);
                    }
               };

               return () => resubscribe();
          }, [isFocused])
     );
     */

     logDebugMessage("Active account is " + activeAccount);
     logDebugMessage("User dispaly name is " + user.displayName);

     const activeItem = availableAccounts.find(
          item => activeAccount == item.ils_barcode || item.cat_username
     );

     return (
          <Center>
               <AlertDialog leastDestructiveRef={cancelRef} isOpen={isOpen} onClose={() => GoBackHome()}>
                    <AlertDialogBackdrop />
                    <AlertDialogContent style={{ backgroundColor: colorMode === 'light' ? uiColors.surface.light : uiColors.surface.dark }}>
                         <AlertDialogHeader><Heading size="md" style={{ color: textColor }}>{getTermFromDictionary(language, 'start_checkout_session')}</Heading></AlertDialogHeader>
                         <AlertDialogBody>
                              <FormControl style={{ paddingBottom: 20 }}>
                                   <FormControlLabel>
                                        <FormControlLabelText style={{ color: textColor }}>{getTermFromDictionary(language, 'select_an_account')}</FormControlLabelText>
                                   </FormControlLabel>
                                   <Select
                                        name="linkedAccount"
                                        selectedValue={activeAccount}
                                        accessibilityLabel={getTermFromDictionary(language, 'select_an_account')}
                                        style={{ marginTop: 4, marginBottom: 12 }}
                                        onValueChange={(itemValue) => setActiveAccount(itemValue)}>
                                        <SelectTrigger variant="outline" size="md">
                                             <SelectInput
                                                  style={{ paddingVertical: 0, color: textColor }}
                                                  value={
                                                       // Find the displayName of the selected account or use placeholder
                                                       (() => {
                                                            if (activeAccount === (user.ils_barcode ?? user.cat_username)) {
                                                                 return user.displayName;
                                                            }
                                                            const found = availableAccounts.find(
                                                                 item => activeAccount === (item.ils_barcode ?? item.cat_username)
                                                            );
                                                            return found ? found.displayName : '';
                                                       })()
                                                  }
                                                  placeholder={getTermFromDictionary(language, 'select_an_account')}
                                             />
                                        </SelectTrigger>
                                        <SelectPortal>
                                             <SelectBackdrop />
                                             <SelectContent style={{ backgroundColor: colorMode === 'light' ? uiColors.surface.light : uiColors.surface.dark, paddingBottom: Platform.OS === 'android' ? insets.bottom + 16 : 16 }}>
                                                  <SelectDragIndicatorWrapper>
                                                       <SelectDragIndicator />
                                                  </SelectDragIndicatorWrapper>
                                                  <SelectScrollView>
                                                       <SelectItem label={user.displayName} value={user.ils_barcode ?? user.cat_username} style={activeAccount === (user.ils_barcode ?? user.cat_username) ? { backgroundColor: runtimeColors.tertiary[300] } : undefined} textStyle={{ color: activeAccount === (user.ils_barcode ?? user.cat_username) ? runtimeColors.tertiary['500-text'] : textColor }} />
                                                       {availableAccounts.map((item, index) => {
                                                            return <SelectItem label={item.displayName} value={item.ils_barcode ?? item.cat_username} key={index} style={activeAccount === (item.ils_barcode || item.cat_username) ? { backgroundColor: runtimeColors.tertiary[300] } : undefined} textStyle={{ color: activeAccount === (item.ils_barcode || item.cat_username) ? runtimeColors.tertiary['500-text'] : textColor }} />;
                                                       })}
                                                  </SelectScrollView>
                                             </SelectContent>
                                        </SelectPortal>
                                   </Select>
                              </FormControl>
                         </AlertDialogBody>
                         <AlertDialogFooter>
                              <ButtonGroup space="sm">
                                   <Button ref={cancelRef} onPress={() => GoBackHome()} style={{ backgroundColor: runtimeColors.primary[500] }}>
                                        <ButtonText style={{ color: runtimeColors.primary['500-text'] }}>{getTermFromDictionary(language, 'cancel')}</ButtonText>
                                   </Button>
                                   <Button onPress={() => StartNewSession()} style={{ backgroundColor: runtimeColors.primary[500] }}>
                                        <ButtonText style={{ color: runtimeColors.primary['500-text'] }}>{getTermFromDictionary(language, 'button_start')}</ButtonText>
                                   </Button>
                              </ButtonGroup>
                         </AlertDialogFooter>
                    </AlertDialogContent>
               </AlertDialog>
          </Center>
     );
};
