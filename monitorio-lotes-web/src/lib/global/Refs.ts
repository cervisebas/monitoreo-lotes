import { createRef } from 'react';
import { DialogRef } from '../components/dialog';
import { DialogLoadingRef } from '../components/dialog-loading';

export const refDialog = createRef<DialogRef>();
export const refDialogLoading = createRef<DialogLoadingRef>();
