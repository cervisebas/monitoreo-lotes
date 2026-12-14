'use client';

import React from 'react';
import { DialogLoading } from '../components/dialog-loading';
import { Dialog } from '../components/dialog';
import { refDialog, refDialogLoading } from './Refs';

export default function GlobalComponents() {
  return (
    <React.Fragment>
      <Dialog ref={refDialog} />
      <DialogLoading ref={refDialogLoading} />
    </React.Fragment>
  );
}
