# Anidor community plugins

Plugins for [Anidor](#) that anyone can install from the app's Plugins page.

A plugin is a small `.anidorplugin` file. It holds data only (effects, looks,
motions and templates) and cannot run as a program on anyone's PC.

## Share your plugin

1. In Anidor, open **Plugins › Make a plugin** and press **Share with everyone**.
   Anidor saves the plugin file and opens this repository's upload page.
2. Drop the file into the `plugins` folder there and press **Propose changes**.
   GitHub makes a pull request for you.
3. Once it is checked and accepted, it shows up in everyone's Anidor.

## Report a plugin

Open an issue and say which plugin and what is wrong with it.

## How it works

`index.json` is the list Anidor reads. It is rebuilt by a GitHub Action every
time a plugin is added or removed, so nobody edits it by hand. Pull requests
are checked by the same script and fail if a file is not a valid plugin.
