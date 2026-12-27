# Close the Tab

**00:00 · Would you share this card?**  
You signed back in with the same passkey. Is this still your receiving address?  
_Virtual passkey replay_

**00:09 · Two valid addresses**  
One setting changed. Anoma built a valid address, but the saved one differs.  
_Virtual passkey replay_

**00:18 · Check all four parts**  
All four parts changed. We keep the card closed and restore the first setting.  
_Virtual passkey replay_

**00:27 · The address returns**  
Restore the setting and Anoma rebuilds the saved address. Every part matches.  
_Virtual passkey replay_

**00:36 · A preview only**  
Now we can preview the card. We shared no payment link and moved no funds.  
_Practice account_

**00:45 · Remove the saved address**  
Remove the saved address. Now we can sign in and still have nothing to compare.  
_Missing reference test_

**00:54 · Bring the reference back**  
Restore the saved card. We can check the new address against a trusted copy.  
_Practice account_

**01:03 · Try the software**  
Here we run the Anoma software with practice inputs. No sign-in is needed.  
_Local Anoma SDK_

**01:12 · Change one setting**  
Keep the key fixed and change one setting. Watch the two addresses diverge.  
_Synthetic input_

**01:21 · Switch the key**  
Now change the key itself. A different key can also produce a valid address.  
_Synthetic input_

**01:30 · Restore the original**  
Return to the original inputs. All four parts of the address match again.  
_Synthetic input_

**01:39 · No reference, no preview**  
The software can build an address without a reference. It cannot confirm a match.  
_Synthetic input_

**01:48 · What the check compares**  
We compare the full public fields, even when the screen shortens the address.  
_Local Anoma SDK_

**01:57 · What we tested**  
Our browser used a virtual passkey. We still need a physical device trial.  
_Recorded browser test_

**02:06 · Try the envelope**  
Choose Close and reopen. Would you share the address before comparing both cards?  
_Interactive demo_

[Try the app](https://close-the-tab-kyuminkim.vercel.app/)
