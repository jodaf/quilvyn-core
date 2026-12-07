/*
Copyright 2026, James J. Hayes

This program is free software; you can redistribute it and/or modify it under
the terms of the GNU General Public License as published by the Free Software
Foundation; either version 2 of the License, or (at your option) any later
version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with
this program; if not, write to the Free Software Foundation, Inc., 59 Temple
Place, Suite 330, Boston, MA 02111-1307 USA.
*/

/*jshint esversion: 6 */
/* jshint forin: false */
/* globals Expr, ObjectViewer, Quilvyn, QuilvynRules, QuilvynUtils */
"use strict";

/*
 * This module loads the rules for the System Reference Documents v3.5. The
 * SRD35 function contains methods that load rules for particular parts of the
 * SRD: raceRules for character races; shieldRules for shields; etc. These
 * member methods can be called independently in order to use a subset of the
 * SRD v3.5 rules.  Similarly, the constant fields of SRD35 (ALIGNMENTS, FEATS,
 * etc.) can be manipulated to modify the choices available to the user.
 */
function SRD35() {

  let rules = new QuilvynRules('SRD v3.5', SRD35.VERSION);
  rules.plugin = SRD35;
  SRD35.rules = rules;

  rules.defineChoice('choices', SRD35.CHOICES);
  rules.choiceEditorElements = SRD35.choiceEditorElements;
  rules.choiceRules = SRD35.choiceRules;
  rules.removeChoice = SRD35.removeChoice;
  rules.editorElements = SRD35.initialEditorElements();
  rules.getFormats = SRD35.getFormats;
  rules.getPlugins = SRD35.getPlugins;
  rules.makeValid = SRD35.makeValid;
  rules.randomizeOneAttribute = SRD35.randomizeOneAttribute;
  rules.defineChoice('random', SRD35.RANDOMIZABLE_ATTRIBUTES);
  rules.getChoices = SRD35.getChoices;
  rules.ruleNotes = SRD35.ruleNotes;

  SRD35.createViewers(rules, SRD35.VIEWERS);
  rules.defineChoice('extras',
    'feats', 'featCount', 'sanityNotes', 'selectableFeatureCount',
    'validationNotes'
  );
  rules.defineChoice('preset',
    'race:Race,select-one,races', 'levels:Class Levels,bag,levels',
    'prestige:Prestige Levels,bag,prestiges', 'npc:NPC Levels,bag,nPCs');

  SRD35.abilityRules(rules);
  SRD35.aideRules(rules, SRD35.ANIMAL_COMPANIONS, SRD35.FAMILIARS);
  SRD35.combatRules(rules, SRD35.ARMORS, SRD35.SHIELDS, SRD35.WEAPONS);
  SRD35.magicRules(rules, SRD35.SCHOOLS, SRD35.SPELLS);
  SRD35.identityRules(
    rules, SRD35.ALIGNMENTS, SRD35.CLASSES, SRD35.DEITIES, SRD35.RACES,
    SRD35.PRESTIGE_CLASSES, SRD35.NPC_CLASSES
  );
  SRD35.talentRules
    (rules, SRD35.FEATS, SRD35.FEATURES, SRD35.GOODIES, SRD35.LANGUAGES,
     SRD35.SKILLS);

  Quilvyn.addRuleSet(rules);

}

SRD35.VERSION = '2.4.1.16';

/* List of choices that can be expanded by house rules. */
// Note: Left Goody out of this list for now because inclusion would require
// documenting how to construct regular expressions.
SRD35.CHOICES = [
  'Animal Companion', 'Armor', 'Class', 'Class Feature', 'Deity', 'Familiar',
  'Feat', 'Feature', 'Language', 'NPC', 'Prestige', 'Race', 'Race Feature',
  'School', 'Shield', 'Skill', 'Spell', 'Weapon'
];
/*
 * List of items handled by randomizeOneAttribute method. The order handles
 * dependencies among attributes when generating random characters.
 */
SRD35.RANDOMIZABLE_ATTRIBUTES = [
  'abilities', 'charisma', 'constitution', 'dexterity', 'intelligence',
  'strength', 'wisdom', 'name', 'race', 'gender', 'alignment', 'deity',
  'levels', 'selectableFeatures', 'feats', 'skills', 'languages', 'hitPoints',
  'armor', 'shield', 'weapons', 'spells', 'companion'
];
SRD35.VIEWERS = ['Collected Notes', 'Compact', 'Standard', 'Stat Block'];

SRD35.ABILITIES = {
  'Charisma':'',
  'Constitution':'',
  'Dexterity':'',
  'Intelligence':'',
  'Strength':'',
  'Wisdom':''
};
SRD35.ALIGNMENTS = {
  'Chaotic Evil':'',
  'Chaotic Good':'',
  'Chaotic Neutral':'',
  'Neutral Evil':'',
  'Neutral Good':'',
  'Neutral':'',
  'Lawful Evil':'',
  'Lawful Good':'',
  'Lawful Neutral':''
};
SRD35.ANIMAL_COMPANIONS = {

  // Attack, Dam, AC include all modifiers
  'Badger':
    'Str=8 Dex=17 Con=15 Int=2 Wis=12 Cha=6 HD=1 AC=15 Attack=4 ' +
    'Dam=2@1d2-1,1d3-1 Size=Small Speed=30',
  'Camel':
    'Str=18 Dex=16 Con=14 Int=2 Wis=11 Cha=4 HD=3 AC=13 Attack=0 Dam=1d4+2 ' +
    'Size=Large Speed=50',
  'Dire Rat':
    'Str=10 Dex=17 Con=12 Int=1 Wis=12 Cha=4 HD=1 AC=15 Attack=4 Dam=1d4 ' +
    'Size=Small Speed=40',
  'Dog':
    'Str=13 Dex=17 Con=15 Int=2 Wis=12 Cha=6 HD=1 AC=15 Attack=2 Dam=1d4+1 ' +
    'Size=Small Speed=40',
  'Eagle':
    'Str=10 Dex=15 Con=12 Int=2 Wis=14 Cha=6 HD=1 AC=14 Attack=3 ' +
    'Dam=2@1d4,1d4 Size=Small Speed=80',
  'Hawk':
    'Str=6 Dex=17 Con=10 Int=2 Wis=14 Cha=6 HD=1 AC=17 Attack=5 ' +
    'Dam=1d4-2 Size=Tiny Speed=60',
  'Heavy Horse':
    'Str=16 Dex=13 Con=15 Int=2 Wis=12 Cha=6 HD=3 AC=13 Attack=-1 Dam=1d6+1 ' +
    'Size=Large Speed=50',
  'Light Horse':
    'Str=14 Dex=13 Con=15 Int=2 Wis=12 Cha=6 HD=3 AC=13 Attack=-2 Dam=1d4+1 ' +
    'Size=Large Speed=60',
  'Medium Shark':
    'Str=13 Dex=15 Con=13 Int=1 Wis=12 Cha=2 HD=3 AC=15 Attack=4 Dam=1d6+1 ' +
    'Size=Medium Speed=60',
  'Medium Viper':
    'Str=8 Dex=17 Con=11 Int=1 Wis=12 Cha=2 HD=2 AC=16 Attack=4 Dam=1d4-1 ' +
    'Size=Medium Speed=20',
  'Owl':
    'Str=4 Dex=17 Con=10 Int=2 Wis=14 Cha=4 HD=1 AC=17 Attack=5 Dam=1d4-3 ' +
    'Size=Tiny Speed=40',
  'Pony':
    'Str=13 Dex=13 Con=12 Int=2 Wis=11 Cha=4 HD=2 AC=13 Attack=-3 Dam=1d3 ' +
    'Size=Medium Speed=40',
  'Porpoise':
    'Str=11 Dex=17 Con=13 Int=2 Wis=12 Cha=6 HD=2 AC=15 Attack=4 Dam=2d4 ' +
    'Size=Medium Speed=80',
  'Riding Dog':
    'Str=15 Dex=15 Con=15 Int=2 Wis=12 Cha=6 HD=2 AC=16 Attack=3 Dam=1d6+3 ' +
    'Size=Medium Speed=40',
  'Small Viper':
    'Str=6 Dex=17 Con=11 Int=1 Wis=12 Cha=2 HD=1 AC=17 Attack=4 Dam=1d2-2 ' +
    'Size=Small Speed=20',
  'Squid':
    'Str=14 Dex=17 Con=11 Int=1 Wis=12 Cha=2 HD=3 AC=16 Attack=4 Dam=0,1d6+1 ' +
    'Size=Medium Speed=60',
  'Wolf':
    'Str=13 Dex=15 Con=15 Int=2 Wis=12 Cha=6 HD=2 AC=14 Attack=3 Dam=1d6+1 ' +
    'Size=Medium Speed=50',

  'Ape':
    'Str=21 Dex=15 Con=14 Int=2 Wis=12 Cha=7 HD=4 AC=14 Attack=7 ' +
    'Dam=1d6+5,1d6+2 Size=Large Speed=30 Level=4',
  'Bison':
    'Str=22 Dex=10 Con=16 Int=2 Wis=11 Cha=4 HD=5 AC=13 Attack=8 Dam=1d8+9 ' +
    'Size=Large Speed=40 Level=4',
  'Black Bear':
    'Str=19 Dex=13 Con=15 Int=2 Wis=12 Cha=6 HD=3 AC=13 Attack=6 ' +
    'Dam=2@1d4+4,1d6+2 Size=Medium Speed=40 Level=4',
  'Boar':
    'Str=15 Dex=10 Con=17 Int=2 Wis=13 Cha=4 HD=3 AC=16 Attack=4 Dam=1d8+3 ' +
    'Size=Medium Speed=40 Level=4',
  'Cheetah':
    'Str=16 Dex=19 Con=15 Int=2 Wis=12 Cha=6 HD=3 AC=15 Attack=6 ' +
    'Dam=2@1d2+1,1d6+3 Size=Medium Speed=50 Level=4',
  'Constrictor':
    'Str=17 Dex=17 Con=13 Int=1 Wis=12 Cha=2 HD=3 AC=15 Attack=5 Dam=1d3+4 ' +
    'Size=Medium Speed=20 Level=4',
  'Crocodile':
    'Str=19 Dex=12 Con=17 Int=1 Wis=12 Cha=2 HD=3 AC=15 Attack=6 ' +
    'Dam=1d8+6,1d12+6 Size=Medium Speed=30 Level=4',
  'Dire Badger':
    'Str=14 Dex=17 Con=19 Int=2 Wis=12 Cha=10 HD=3 AC=16 Attack=4 ' +
    'Dam=2@1d4+2,1d6+1 Size=Medium Speed=30 Level=4',
  'Dire Bat':
    'Str=17 Dex=22 Con=17 Int=2 Wis=14 Cha=6 HD=4 AC=20 Attack=5 Dam=1d8+4 ' +
    'Size=Medium Speed=40 Level=4',
  'Dire Weasel':
    'Str=14 Dex=19 Con=10 Int=2 Wis=12 Cha=11 HD=3 AC=16 Attack=6 Dam=1d6+3 ' +
    'Size=Medium Speed=40 Level=4',
  'Large Shark':
    'Str=17 Dex=15 Con=13 Int=1 Wis=12 Cha=2 HD=7 AC=15 Attack=7 Dam=1d8+4 ' +
    'Size=Large Speed=60 Level=4',
  'Large Viper':
    'Str=10 Dex=17 Con=11 Int=1 Wis=12 Cha=2 HD=3 AC=15 Attack=4 Dam=1d4 ' +
    'Size=Large Speed=20 Level=4',
  'Leopard':
    'Str=16 Dex=19 Con=15 Int=2 Wis=12 Cha=6 HD=3 AC=15 Attack=6 ' +
    'Size=Medium Dam=2@1d3+1,1d6+3 Speed=40 Level=4',
  'Monitor Lizard':
    'Str=17 Dex=15 Con=17 Int=1 Wis=12 Cha=2 HD=3 AC=15 Attack=5 Dam=1d8+4 ' +
    'Size=Medium Speed=30 Level=4',
  'Wolverine':
    'Str=14 Dex=15 Con=19 Int=2 Wis=12 Cha=10 HD=3 AC=14 Attack=4 ' +
    'Dam=2@1d4+2,1d6+1 Size=Medium Speed=30 Level=4',

  'Brown Bear':
    'Str=27 Dex=13 Con=19 Int=2 Wis=12 Cha=6 HD=6 AC=15 Attack=11 ' +
    'Dam=2@1d8+8,2d6+4 Size=Large Speed=40 Level=7',
  'Deinonychus':
    'Str=19 Dex=15 Con=19 Int=2 Wis=12 Cha=10 HD=4 AC=17 Attack=7 ' +
    'Dam=1d8+4,2@1d3+2,2d4+2 Size=Medium Speed=60 Level=7',
  'Dire Ape':
    'Str=22 Dex=15 Con=14 Int=2 Wis=12 Cha=7 HD=5 AC=15 Attack=8 ' +
    'Dam=2@1d6+6,1d8+3 Size=Large Speed=30 Level=7',
  'Dire Boar':
    'Str=27 Dex=10 Con=17 Int=2 Wis=13 Cha=8 HD=7 AC=15 Attack=12 Dam=1d8+12 ' +
    'Size=Large Speed=40 Level=7',
  'Dire Wolf':
    'Str=25 Dex=15 Con=17 Int=2 Wis=12 Cha=10 HD=6 AC=14 Attack=11 ' +
    'Size=Large Dam=1d8+10 Speed=50 Level=7',
  'Dire Wolverine':
    'Str=22 Dex=17 Con=19 Int=2 Wis=12 Cha=10 HD=5 AC=16 Attack=8 ' +
    'Dam=2@1d6+6,1d8+3 Size=Large Speed=30 Level=7',
  'Elasmosaurus':
    'Str=26 Dex=14 Con=22 Int=2 Wis=13 Cha=9 HD=10 AC=13 Attack=13 ' +
    'Dam=2d8+12 Size=Huge Speed=50 Level=7',
  'Giant Crocodile':
    'Str=27 Dex=12 Con=19 Int=1 Wis=12 Cha=2 HD=7 AC=16 Attack=11 ' +
    'Dam=2d8+12,1d12+12 Size=Huge Speed=30 Level=7',
  'Huge Viper':
    'Str=16 Dex=15 Con=13 Int=1 Wis=12 Cha=2 HD=6 AC=15 Attack=6 Dam=1d6+4 ' +
    'Size=Huge Speed=20 Level=7',
  'Lion':
    'Str=21 Dex=17 Con=15 Int=2 Wis=12 Cha=6 HD=5 AC=15 Attack=7 ' +
    'Dam=2@1d4+5,1d8+2 Size=Large Speed=40 Level=7',
  'Rhinoceros':
    'Str=26 Dex=10 Con=21 Int=2 Wis=13 Cha=2 HD=8 AC=16 Attack=13 Dam=2d6+12 ' +
    'Size=Large Speed=30 Level=7',
  'Tiger':
    'Str=23 Dex=15 Con=17 Int=2 Wis=12 Cha=6 HD=6 AC=14 Attack=9 ' +
    'Dam=2@1d8+6,2d6+3 Size=Large Speed=40 Level=7',

  'Dire Lion':
    'Str=25 Dex=15 Con=17 Int=2 Wis=12 Cha=10 HD=8 AC=13 Attack=15 ' +
    'Dam=2@1d6+7,1d8+3 Size=Large Speed=40 Level=10',
  'Giant Constrictor':
    'Str=25 Dex=17 Con=13 Int=1 Wis=12 Cha=2 HD=11 AC=12 Attack=15 ' +
    'Dam=1d8+10 Size=Huge Speed=20 Level=10',
  'Huge Shark':
    'Str=21 Dex=15 Con=15 Int=1 Wis=12 Cha=2 HD=10 AC=15 Attack=10 Dam=2d6+7 ' +
    'Size=Huge Speed=60 Level=10',
  'Megaraptor':
    'Str=21 Dex=15 Con=21 Int=2 Wis=15 Cha=10 HD=8 AC=17 Attack=10 ' +
    'Dam=2d6+5,2@1d4+2,1d8+2 Size=Large Speed=60 Level=10',
  'Orca':
    'Str=27 Dex=15 Con=21 Int=2 Wis=14 Cha=6 HD=9 AC=16 Attack=12 Dam=2d6+12 ' +
    'Size=Huge Speed=50 Level=10',
  'Polar Bear':
    'Str=27 Dex=13 Con=19 Int=2 Wis=12 Cha=6 HD=8 AC=15 Attack=13 ' +
    'Dam=2@1d8+8,2d6+4 Size=Large Speed=40 Level=10',

  'Dire Bear':
    'Str=31 Dex=13 Con=19 Int=2 Wis=12 Cha=10 HD=12 AC=17 Attack=19 ' +
    'Size=Large Dam=2@2d4+10,2d8+5 Speed=40 Level=13',
  'Elephant':
    'Str=30 Dex=10 Con=21 Int=2 Wis=13 Cha=7 HD=11 AC=15 Attack=16 ' +
    'Dam=2d6+10,2@2d6+5 Size=Huge Speed=40 Level=13',
  'Giant Octopus':
    'Str=20 Dex=15 Con=13 Int=2 Wis=12 Cha=3 HD=8 AC=18 Attack=10 ' +
    'Dam=8@1d4+5,1d8+2 Size=Large Speed=30 Level=13',

  'Dire Shark':
    'Str=23 Dex=15 Con=17 Int=1 Wis=12 Cha=10 HD=18 AC=17 Attack=18 ' +
    'Dam=2d8+9 Size=Huge Speed=60 Level=16',
  'Dire Tiger':
    'Str=27 Dex=15 Con=17 Int=2 Wis=12 Cha=10 HD=16 AC=17 Attack=20 ' +
    'Dam=2@2d4+8,2d6+4 Size=Large Speed=40 Level=16',
  'Giant Squid':
    'Str=26 Dex=17 Con=13 Int=1 Wis=12 Cha=2 HD=12 AC=17 Attack=15 ' +
    'Dam=10@1d6+8,2d8+4 Size=Huge Speed=80 Level=16',
  'Triceratops':
    'Str=30 Dex=9 Con=25 Int=1 Wis=12 Cha=7 HD=16 AC=18 Attack=20 Dam=2d8+15 ' +
    'Size=Huge Speed=30 Level=16',
  'Tyrannosaurus':
    'Str=28 Dex=12 Con=21 Int=2 Wis=15 Cha=10 HD=18 AC=14 Attack=20 ' +
    'Dam=3d6+13 Size=Huge Speed=30 Level=16',

  // Blackguard fiendish servants
  'Bat':
    'Str=1 Dex=15 Con=10 Int=2 Wis=14 Cha=4 HD=1 AC=16 Attack=0 Dam=0 ' +
    'Size=Diminutive Speed=40',
  'Cat':
    'Str=3 Dex=15 Con=10 Int=2 Wis=12 Cha=7 HD=1 AC=14 Attack=4 ' +
    'Dam=2@1d2-4,1d3-4 Size=Tiny Speed=30',
  'Raven':
    'Str=1 Dex=15 Con=10 Int=2 Wis=14 Cha=6 HD=1 AC=14 Attack=4 Dam=1d2-5 ' +
    'Size=Tiny Speed=40',
  'Toad':
    'Str=1 Dex=12 Con=11 Int=1 Wis=14 Cha=4 HD=1 AC=15 Attack=0 Dam=0 ' +
    'Size=Diminutive Speed=5'

};
SRD35.ARMORS = {
  'None':'AC=0 Weight=None Dex=10 Skill=0 Spell=0',
  'Padded':'AC=1 Weight=Light Dex=8 Skill=0 Spell=5',
  'Leather':'AC=2 Weight=Light Dex=6 Skill=0 Spell=10',
  'Studded Leather':'AC=3 Weight=Light Dex=5 Skill=-1 Spell=15',
  'Chain Shirt':'AC=4 Weight=Light Dex=4 Skill=-2 Spell=20',
  'Hide':'AC=3 Weight=Medium Dex=4 Skill=-3 Spell=20',
  'Scale Mail':'AC=4 Weight=Medium Dex=3 Skill=-4 Spell=25',
  'Chainmail':'AC=5 Weight=Medium Dex=2 Skill=-5 Spell=30',
  'Breastplate':'AC=5 Weight=Medium Dex=3 Skill=-4 Spell=25',
  'Splint Mail':'AC=6 Weight=Heavy Dex=0 Skill=-7 Spell=40',
  'Banded Mail':'AC=6 Weight=Heavy Dex=1 Skill=-6 Spell=35',
  'Half Plate':'AC=7 Weight=Heavy Dex=0 Skill=-7 Spell=40',
  'Full Plate':'AC=8 Weight=Heavy Dex=1 Skill=-6 Spell=35'
};
SRD35.FAMILIARS = {

  // Attack, Dam, AC include all modifiers
  'Bat':
    'Str=1 Dex=15 Con=10 Int=2 Wis=14 Cha=4 HD=1 AC=16 Attack=0 Dam=0 ' +
    'Size=Diminutive Speed=40',
  'Cat':
    'Str=3 Dex=15 Con=10 Int=2 Wis=12 Cha=7 HD=1 AC=14 Attack=4 ' +
    'Dam=2@1d2-4,1d3-4 Size=Tiny Speed=30',
  'Hawk':
    'Str=6 Dex=17 Con=10 Int=2 Wis=14 Cha=6 HD=1 AC=17 Attack=5 Dam=1d4-2 ' +
    'Size=Tiny Speed=60',
  'Lizard':
    'Str=3 Dex=15 Con=10 Int=1 Wis=12 Cha=2 HD=1 AC=14 Attack=4 Dam=1d4-4 ' +
    'Size=Tiny Speed=20',
  'Owl':
    'Str=4 Dex=17 Con=10 Int=2 Wis=14 Cha=4 HD=1 AC=17 Attack=5 Dam=1d4-3 ' +
    'Size=Tiny Speed=40',
  'Rat':
    'Str=2 Dex=15 Con=10 Int=2 Wis=12 Cha=2 HD=1 AC=14 Attack=4 Dam=1d3-4 ' +
    'Size=Tiny Speed=15',
  'Raven':
    'Str=1 Dex=15 Con=10 Int=2 Wis=14 Cha=6 HD=1 AC=14 Attack=4 Dam=1d2-5 ' +
    'Size=Tiny Speed=40',
  'Tiny Viper':
    'Str=4 Dex=17 Con=11 Int=1 Wis=12 Cha=2 HD=1 AC=17 Attack=5 Dam=1 ' +
    'Size=Tiny Speed=15',
  'Toad':
    'Str=1 Dex=12 Con=11 Int=1 Wis=14 Cha=4 HD=1 AC=15 Attack=0 Dam=0 ' +
    'Size=Diminutive Speed=5',
  'Weasel':
    'Str=3 Dex=15 Con=10 Int=2 Wis=12 Cha=5 HD=1 AC=14 Dam=1d3-4 Attack=4 ' +
    'Size=Tiny Speed=20',

  'Air Elemental':
    'Str=10 Dex=17 Con=10 Int=4 Wis=11 Cha=11 HD=2 AC=17 Attack=5 Dam=1d4 ' +
    'Size=Small Speed=100 Level=5',
  'Air Mephit':
    'Str=10 Dex=17 Con=10 Int=6 Wis=11 Cha=15 HD=3 AC=17 Attack=4 Dam=2@1d3 ' +
    'Size=Small Speed=60 Level=7',
  'Dust Mephit':
    'Str=10 Dex=17 Con=10 Int=6 Wis=11 Cha=15 HD=3 AC=17 Attack=4 Dam=2@1d3 ' +
    'Size=Small Speed=50 Level=7',
  'Earth Elemental':
    'Str=17 Dex=8 Con=13 Int=4 Wis=11 Cha=11 HD=2 AC=17 Attack=5 Dam=1d6+4 ' +
    'Size=Small Speed=20 Level=5',
  'Earth Mephit':
    'Str=17 Dex=8 Con=13 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=7 Dam=2@1d3+3 ' +
    'Size=Small Speed=40 Level=7',
  'Fire Elemental':
    'Str=10 Dex=13 Con=10 Int=4 Wis=11 Cha=11 HD=2 AC=15 Attack=3 ' +
    'Dam=1d4,1d4 Size=Small Speed=50 Level=5',
  'Fire Mephit':
    'Str=10 Dex=13 Con=10 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=4 ' +
    'Dam=2@1d3,1d4 Size=Small Speed=50 Level=7',
  'Formian Worker':
    'Str=13 Dex=14 Con=13 Int=6 Wis=10 Cha=9 HD=1 AC=17 Attack=3 Dam=1d4+1 ' +
    'Size=Small Speed=40 Level=7',
  'Homunculus':
    'Str=8 Dex=15 Con=0 Int=10 Wis=12 Cha=7 HD=2 AC=14 Attack=2 Dam=1d4-1 ' +
    'Size=Tiny Speed=50 Level=7',
  'Ice Mephit':
    'Str=10 Dex=17 Con=10 Int=6 Wis=11 Cha=15 HD=3 AC=18 Attack=4 ' +
    'Dam=2@1d3,1d4 Size=Small Speed=50 Level=7',
  'Imp':
    'Str=10 Dex=20 Con=10 Int=10 Wis=12 Cha=14 HD=3 AC=20 Attack=8 Dam=1d4 ' +
    'Size=Tiny Speed=50 Level=7',
  'Magma Mephit':
    'Str=10 Dex=13 Con=10 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=4 ' +
    'Dam=2@1d3,1d4 Size=Small Speed=50 Level=7',
  'Ooze Mephit':
    'Str=14 Dex=10 Con=13 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=6 ' +
    'Dam=2@1d3+2 Size=Small Speed=40 Level=7',
  'Pseudodragon':
    'Str=6 Dex=15 Con=13 Int=10 Wis=12 Cha=10 HD=2 AC=18 Attack=6 Dam=1d3-2 ' +
    'Size=Tiny Speed=60 Level=7',
  'Quasit':
    'Str=8 Dex=17 Con=10 Int=10 Wis=12 Cha=10 HD=3 AC=18 Attack=8 ' +
    'Dam=1d3-1,1d4-1 Size=Tiny Speed=50 Level=7',
  'Salt Mephit':
    'Str=17 Dex=8 Con=13 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=7 Dam=2@1d3+3 ' +
    'Size=Small Speed=40 Level=7',
  'Shocker Lizard':
    'Str=10 Dex=15 Con=13 Int=2 Wis=12 Cha=6 HD=2 AC=16 Attack=3 Dam=1d4 ' +
    'Size=Small Speed=40 Level=5',
  'Steam Mephit':
    'Str=10 Dex=13 Con=10 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=4 ' +
    'Dam=2@1d3,1d4 Size=Small Speed=50 Level=7',
  'Stirge':
    'Str=3 Dex=19 Con=10 Int=1 Wis=12 Cha=6 HD=1 AC=16 Attack=7 Dam=0 ' +
    'Size=Tiny Speed=40 Level=5',
  'Water Elemental':
    'Str=14 Dex=10 Con=13 Int=4 Wis=11 Cha=11 HD=2 AC=17 Attack=4 Dam=1d6+3 ' +
    'Size=Small Speed=90 Level=5',
  'Water Mephit':
    'Str=14 Dex=10 Con=13 Int=6 Wis=11 Cha=15 HD=3 AC=16 Attack=6 ' +
    'Dam=2@1d3+2 Size=Small Speed=40 Level=7'

};
SRD35.FEATS = {
  'Acrobatic':'Type=General',
  'Agile':'Type=General',
  'Alertness':'Type=General',
  'Animal Affinity':'Type=General',
  'Armor Proficiency (Heavy)':'Type=General Require="armorProficiency.Medium"',
  'Armor Proficiency (Light)':'Type=General',
  'Armor Proficiency (Medium)':'Type=General Require="armorProficiency.Light"',
  'Athletic':'Type=General',
  'Augment Summoning':
    'Type=General Require="features.Spell Focus (Conjuration)"',
  'Blind-Fight':'Type=Fighter',
  'Brew Potion':'Type="Item Creation" Require="casterLevel >= 3"',
  'Cleave':'Type=Fighter Require="features.Power Attack","strength >= 13"',
  'Combat Casting':'Type=General Imply="casterLevel >= 1"',
  'Combat Expertise':'Type=Fighter Require="intelligence >= 13"',
  'Combat Reflexes':'Type=Fighter',
  'Craft Magic Arms And Armor':
    'Type="Item Creation" Require="casterLevel >= 5"',
  'Craft Rod':'Type="Item Creation" Require="casterLevel >= 9"',
  'Craft Staff':'Type="Item Creation" Require="casterLevel >= 12"',
  'Craft Wand':'Type="Item Creation" Require="casterLevel >= 5"',
  'Craft Wondrous Item':'Type="Item Creation" Require="casterLevel >= 3"',
  'Deceitful':'Type=General',
  'Deflect Arrows':
    'Type=Fighter Require="dexterity >= 13","features.Improved Unarmed Strike"',
  'Deft Hands':'Type=General',
  'Diehard':'Type=General Require="features.Endurance"',
  'Diligent':'Type=General',
  'Dodge':'Type=Fighter Require="dexterity >= 13"',
  'Empower Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Endurance':'Type=General',
  'Enlarge Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Eschew Materials':'Type=General Imply="casterLevel >= 1"',
  'Exotic Weapon Proficiency (%exoticWeapon)':
    'Type=General Require="baseAttack >= 1" Imply="weapons.%exoticWeapon"',
  'Extend Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Extra Turning':'Type=General Require="turningLevel >= 1"',
  'Far Shot':'Type=Fighter Require="features.Point-Blank Shot"',
  'Forge Ring':'Type="Item Creation" Require="casterLevel >= 12"',
  'Great Cleave':
    'Type=Fighter Require="strength >= 13","baseAttack >= 4","features.Cleave","features.Power Attack"',
  'Great Fortitude':'Type=General',
  'Greater Spell Focus (%school)':
    'Type=General Require="features.Spell Focus (%school)"',
  'Greater Spell Penetration':
    'Type=General Imply="casterLevel >= 1" Require="features.Spell Penetration"',
  'Greater Two-Weapon Fighting':
    'Type=Fighter Require="dexterity >= 12","baseAttack >= 11","features.Two-Weapon Fighting","features.Improved Two-Weapon Fighting"',
  'Greater Weapon Focus (%weapon)':
    'Type=Fighter Require="features.Weapon Focus (%weapon)","levels.Fighter >= 8" Imply="ownedWeapons.%weapon"',
  'Greater Weapon Specialization (%weapon)':
    'Type=Fighter Require="features.Weapon Focus (%weapon)","features.Greater Weapon Focus (%weapon)","features.Weapon Specialization (%weapon)","levels.Fighter >= 12" Imply="ownedWeapons.%weapon"',
  'Heighten Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Improved Bull Rush':
    'Type=Fighter Require="strength >= 13","features.Power Attack"',
  'Improved Counterspell':'Type=General Imply="casterLevel >= 1"',
  'Improved Critical (%weapon)':
    'Type=Fighter Require="baseAttack >= 8" Imply="ownedWeapons.%weapon"',
  'Improved Disarm':
    'Type=Fighter Require="intelligence >= 13","features.Combat Expertise"',
  'Improved Familiar':'Type=General Require="features.Summon Familiar"',
  'Improved Feint':
    'Type=Fighter Require="intelligence >= 13","features.Combat Expertise"',
  'Improved Grapple':
    'Type=Fighter Require="dexterity >= 13","features.Improved Unarmed Strike"',
  'Improved Initiative':'Type=Fighter',
  'Improved Overrun':
    'Type=Fighter Require="strength >= 13","features.Power Attack"',
  'Improved Precise Shot':
    'Type=Fighter Require="dexterity >= 13","baseAttack >= 11","features.Point-Blank Shot","features.Precise Shot"',
  'Improved Shield Bash':'Type=Fighter Require="armorProficiency.Shield"',
  'Improved Sunder':
    'Type=Fighter Require="strength >= 13","features.Power Attack"',
  'Improved Trip':
    'Type=Fighter Require="intelligence >= 13","features.Combat Expertise"',
  'Improved Turning':'Type=General Require="turningLevel >= 1"',
  'Improved Two-Weapon Fighting':
    'Type=Fighter Require="dexterity >= 13","baseAttack >= 6","features.Two-Weapon Fighting"',
  'Improved Unarmed Strike':'Type=Fighter',
  'Investigator':'Type=General',
  'Iron Will':'Type=General',
  'Leadership':'Type=General Require="level >= 6"',
  'Lightning Reflexes':'Type=General',
  'Magical Aptitude':'Type=General',
  'Manyshot':
    'Type=Fighter Require="dexterity >= 17","baseAttack >= 6","features.Point-Blank Shot","features.Rapid Shot"',
  'Martial Weapon Proficiency (%martialWeapon)':
    'Type=General Imply="weapons.%martialWeapon"',
  'Maximize Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Mobility':'Type=Fighter Require="dexterity >= 13",features.Dodge',
  'Mounted Archery':
    'Type=Fighter Require="features.Mounted Combat",skills.Ride',
  'Mounted Combat':'Type=Fighter Require=skills.Ride',
  'Natural Spell':'Type=General Require="wisdom >= 13","features.Wild Shape"',
  'Negotiator':'Type=General',
  'Nimble Fingers':'Type=General',
  'Persuasive':'Type=General',
  'Point-Blank Shot':'Type=Fighter',
  'Power Attack':'Type=Fighter Require="strength >= 13"',
  'Precise Shot':'Type=Fighter Require="features.Point-Blank Shot"',
  'Quick Draw':'Type=Fighter Require="baseAttack >= 1"',
  'Quicken Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Rapid Reload (Hand)':'Type=Fighter Imply="weapons.Hand Crossbow"',
  'Rapid Reload (Heavy)':'Type=Fighter Imply="weapons.Heavy Crossbow"',
  'Rapid Reload (Light)':'Type=Fighter Imply="weapons.Light Crossbow"',
  'Rapid Shot':
    'Type=Fighter Require="dexterity >= 13","features.Point-Blank Shot"',
  'Ride-By Attack':'Type=Fighter Require="features.Mounted Combat",skills.Ride',
  'Run':'Type=General',
  'Scribe Scroll':'Type="Item Creation" Require="casterLevel >= 1"',
  'Self-Sufficient':'Type=General',
  'Shield Proficiency':'Type=General',
  'Shot On The Run':
    'Type=Fighter Require="dexterity >= 13","baseAttack >= 4",features.Dodge,features.Mobility,"features.Point-Blank Shot"',
  'Silent Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Simple Weapon Proficiency':'Type=General',
  'Skill Focus (%skill)':'Type=General',
  'Snatch Arrows':
    'Type=Fighter Require="dexterity >= 15","features.Deflect Arrows","features.Improved Unarmed Strike"',
  'Spell Focus (%school)':'Type=General Imply="casterLevel >= 1"',
  'Spell Mastery':
    'Type=Wizard Imply="intelligenceModifier > 0" Require="levels.Wizard >= 1"',
  'Spell Penetration':'Type=General Imply="casterLevel >= 1"',
  'Spirited Charge':
    'Type=Fighter Require="features.Mounted Combat","features.Ride-By Attack",skills.Ride',
  'Spring Attack':
    'Type=Fighter Require="dexterity >= 13","baseAttack >= 4",features.Dodge,features.Mobility',
  'Stealthy':'Type=General',
  'Still Spell':'Type=Metamagic Imply="casterLevel >= 1"',
  'Stunning Fist':
    'Type=Fighter Require="dexterity >= 13","wisdom >= 13","baseAttack >= 8","features.Improved Unarmed Strike"',
  'Toughness':'Type=General',
  'Tower Shield Proficiency':'Require="armorProficiency.Shield" Type=General',
  'Track':'Type=General Imply=skills.Survival',
  'Trample':'Type=Fighter Require="features.Mounted Combat",skills.Ride',
  'Two-Weapon Defense':
    'Type=Fighter Require="dexterity >= 15","features.Two-Weapon Fighting"',
  'Two-Weapon Fighting':'Type=Fighter Require="dexterity >= 15"',
  'Weapon Finesse':
    'Type=Fighter Require="baseAttack >= 1" Imply="dexterityModifier > strengthModifier"',
  'Weapon Focus (%weapon)':
    'Type=Fighter Require="baseAttack >= 1" Imply="ownedWeapons.%weapon"',
  'Weapon Specialization (%weapon)':
    'Type=Fighter Require="features.Weapon Focus (%weapon)","levels.Fighter >= 4" Imply="ownedWeapons.%weapon"',
  'Whirlwind Attack':
    'Type=Fighter Require="dexterity >= 13","intelligence >= 13","baseAttack >= 4","features.Combat Expertise",features.Dodge,features.Mobility,"features.Spring Attack"',
  'Widen Spell':'Type=Metamagic Imply="casterLevel >= 1"'
};
SRD35.FEATURES = {

  // Race

  // Dwarf
  'Darkvision':
    'Section=feature ' +
    'Note="R60\' Has black and white vision in complete darkness"',
  'Dodge Giants':
    'Section=combat ' +
    'Note="+4 dodge bonus to Armor Class vs. creatures with the giant type"',
  'Dwarf Ability Adjustment':
    'Section=ability Note="+2 Constitution/-2 Charisma"',
  'Dwarf Crafts':
    'Section=skill Note="+2 Appraise and Craft with stone and metal"',
  'Dwarf Enmity':'Section=combat Note="+1 attacks vs. goblinoids and orcs"',
  'Resist Poison':'Section=save Note="+2 vs. poison"',
  'Resist Spells':'Section=save Note="+2 vs. spells and spell-like effects"',
  'Stability':
    'Section=combat Note="+4 vs. Bull Rush and Trip when standing on ground"',
  'Steady':
    'Section=ability ' +
    'Note="Suffers no Speed penalty in heavy armor or with a heavy load"',
  'Stonecunning':
    'Section=skill ' +
    'Note="+2 Search for unusual stonework and makes an automatic check when within 10\'/Can determine approximate depth underground"',

  // Elf
  'Elf Ability Adjustment':
    'Section=ability Note="+2 Dexterity/-2 Constitution"',
  'Elf Resistances':
    'Section=save,save ' +
    'Note=' +
      '"Has immunity to sleep",' +
      '"+2 vs. enchantment"',
  'Keen Senses (Elf)':
    'Section=skill,skill ' +
    'Note=' +
      '"+2 Listen/+2 Search/+2 Spot",' +
      '"Makes an automatic Search for secret doors within 5\'"',
  'Low-Light Vision':
    'Section=feature Note="Can see double the normal distance in poor light"',

  // Gnome
  // Dodge Giants as above
  'Gnome Ability Adjustment':
    'Section=ability Note="+2 Constitution/-2 Strength"',
  'Gnome Enmity':'Section=combat Note="+1 attacks vs. goblinoid and kobold"',
  'Gnome Magic':
    'Section=magic ' +
    'Note="Can cast <i>Speak With Animals</i> to communicate with burrowing mammals for 1 min%{charisma>=10 ? \', <i>Dancing Lights</i>, <i>Ghost Sound</i>, and <i>Prestidigitation</i>, each\' : \'\'} once per day" ' +
    'Spells="Speak With Animals","Dancing Lights","Ghost Sound","Prestidigitation" ' +
    'SpellAbility=Charisma',
  'Keen Ears':'Section=skill Note="+2 Listen"',
  'Sensitive Nose':'Section=skill Note="+2 Craft (Alchemy)"',
  // Low-Light Vision as above
  'Natural Illusionist':'Section=magic Note="+1 Spell DC (Illusion)"',
  'Resist Illusion':'Section=save Note="+2 vs. illusions"',

  // Half-Elf
  // Elf Resistances as above
  'Elven Blood':'Section=feature Note="Counts as an elf for racial effects"',
  'Keen Senses (Half-Elf)':
    'Section=skill Note="+1 Listen/+1 Search/+1 Spot"',
  // Low-Light Vision as above
  'Sociable':'Section=skill Note="+2 Diplomacy/+2 Gather Information"',

  // Half-Orc
  // Darkvision as above
  'Half-Orc Ability Adjustment':
    'Section=ability Note="+2 Strength/-2 Intelligence/-2 Charisma"',
  'Orc Blood':'Section=feature Note="Counts as an orc for racial effects"',

  // Halfling
  'Accurate':'Section=combat Note="+1 attacks with slings and thrown weapons"',
  'Fortunate':'Section=save Note="+1 Fortitude/+1 Reflex/+1 Will"',
  'Halfling Ability Adjustment':
    'Section=ability Note="+2 Dexterity/-2 Strength"',
  // Keen Ears as above
  'Resist Fear':'Section=save Note="+2 vs. fear"',
  // Small as above
  'Surefooted':'Section=skill Note="+2 Climb/+2 Jump/+2 Move Silently"',

  // Human
  'Bonus Feat (Human)':'Section=feature Note="+1 General Feat"',
  'Skill Bonus (Human)':'Section=skill Note="+%V Skill Points"',

  'Large':
    'Section=ability,combat,combat,skill ' +
    'Note=' +
      '"x2 Load Max",' +
      '"-1 size penalty to Armor Class/-1 Melee Attack/-1 Ranged Attack",' +
      '"+4 special attacks",' +
      '"-4 Hide/+4 Intimidate"',
  'Small':
    'Section=ability,combat,combat,skill ' +
    'Note=' +
      '"x0.75 Load Max",' +
      '"+1 size bonus to Armor Class/+1 Melee Attack/+1 Ranged Attack",' +
      '"-4 special attacks",' +
      '"+4 Hide/-4 Intimidate"',

  // Class

  // Barbarian
  'Damage Reduction':'Section=combat Note="Has DR %V/-"',
  'Fast Movement (Barbarian)':
    'Section=ability Note="+10 Speed; heavy armor or a heavy load negates"',
  'Greater Rage':'Section=combat Note="Has increased Rage effects"',
  'Illiteracy':
    'Section=skill Note="Must spend 2 skill points to read and write"',
  'Improved Uncanny Dodge':
    'Section=combat ' +
    'Note="Cannot be flanked and can be Sneak Attacked only by rogue of level %V or higher"',
  'Indomitable Will':'Section=save Note="+4 Will vs. enchantment during rage"',
  'Mighty Rage':'Section=combat Note="Has increased Rage effects"',
  'Rage':
    'Section=combat ' +
    'Note="Can gain +%{combatNotes.mightyRage?8:combatNotes.greaterRage?6:4} Strength, +%{combatNotes.mightyRage?8:combatNotes.greaterRage?6:4} Constitution, and +%{combatNotes.mightyRage?4:combatNotes.greaterRage?3:2} Will and suffer -2 Armor Class for %V rd%{combatNotes.tirelessRage?\'\':\', becoming fatigued afterward until the end of the encounter,\'} %{levels.Barbarian>=4?(levels.Barbarian//4+1)+\' times\':\'once\'} per day"',
  'Tireless Rage':'Section=combat Note="Has increased rage effects"',
  'Trap Sense':
    'Section=save Note="+%V Reflex and dodge bonus to Armor Class vs. traps"',
  'Uncanny Dodge':
    'Section=combat,combat ' +
    'Note=' +
      '"Retains Dexterity bonus to Armor Class when flat-footed",' +
      '"Retains Dexterity bonus to Armor Class vs. invisible foes"',

  // Bard
  'Bardic Knowledge':
    'Section=skill ' +
    'Note="Can make a +%V check for knowledge of notable people, items, and places"',
  'Bardic Music':
    'Section=skill ' +
    'Note="Can use a Bardic Music effect %V time%{skillNotes.bardicMusic>1?\'s\':\'\'} per day"',
  'Countersong':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Music to allow creatures affected by sonic magic to make saves using the Perform check each rd for up to 10 rd"',
  'Fascinate': // Spell-like ability; no corresponding spell
    'Section=skill ' +
    'Note="R90\' Can use Bardic Music to hold %{(levels.Bard+2)//3} creatures spellbound (save Will vs. Perform check negates for 24 hr; potential threats allow another save) and inflict -4 on reaction skill checks for %{levels.Bard} rd or until a target is threatened"',
  'Inspire Competence':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Music to give an ally +2 checks on a specified skill for up to 2 min"',
  'Inspire Courage':
    'Section=skill ' +
    'Note="Can use Bardic Music to give allies +%{(levels.Bard+4)//6>?1} attacks, damage, and charm and fear saves, lasting for 5 rd after the performance ends"',
  'Inspire Greatness':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Music to give %{levels.Bard>11?((levels.Bard-6)//3)+\' allies\':\'an ally\'} 2d10 temporary hit points, +2 attacks, and +1 Fortitude saves, lasting for 5 rd after the performance ends"',
  'Inspire Heroics':
    'Section=skill ' +
    'Note="R30\' Can use Bardic Music to give %{levels.Bard>17?((levels.Bard-12)//3)+\' allies\':\'an ally\'} +4 saves and a +4 dodge bonus to Armor Class, lasting for 5 rd after the performance ends"',
  'Mass Suggestion':'Section=magic Note="Has increased Suggestion effects"',
  'Simple Somatics':
    'Section=magic ' +
    'Note="Suffers no arcane spell failure risk from wearing light armor"',
  'Song Of Freedom':
    'Section=magic ' +
    'Note="R30\' Can Perform for 1 min to use <i>Break Enchantment</i> effects" ' +
    'Spells="Break Enchantment" ' +
    'SpellAbility=Charisma',
  'Suggestion':
    'Section=magic ' +
    'Note="Can use <i>Suggestion</i> effects on %{magicNotes.massSuggestion?\'fascinated creatures\':\'1 fascinated creature\'}" ' +
    'Spells=Suggestion ' +
    'SpellAbility=Charisma ' +
    'SpellLevel=levels.Bard',

  // Cleric
  'Aligned Spells':
    'Section=magic ' +
    'Note="Cannot cast spells with an alignment opposed to own or deity\'s alignment"',
  'Aura':
    'Section=feature ' +
    'Note="Visible to <i>Detect Chaos/Evil/Good/Law</i>, depending on deity alignment and domains"',
  'Spontaneous Casting (Cleric)':
    'Section=magic ' +
    'Note="Can cast <i>Cure</i> or <i>Inflict</i> spells in place of prepared spells"',
  'Turn Undead':
    'Section=combat ' +
    'Note="R60\' Can turn or rebuke 2d6+%1 HD of undead creatures of up to (d20+%2)/3 HD %3 times per day"',
  'Air Domain':
    'Section=combat ' +
    'Note="Can turn earth creatures and rebuke air creatures %{charismaModifier+3} times per day"',
  'Animal Domain':
    'Section=magic,skill ' +
    'Note=' +
      '"Can use <i>Speak With Animals</i> effects once per day",' +
      '"Knowledge (Nature) is a class skill" ' +
    'Spells="Speak With Animals" ' +
    'SpellAbility=Charisma',
  'Chaos Domain':'Section=magic Note="+1 caster level on Chaotic spells"',
  'Death Domain':
    'Section=combat ' +
    'Note="Touch kills a target with up to %{levels.Cleric}d6 hit points once per day"',
  'Destruction Domain':
    'Section=combat ' +
    'Note="Can gain +4 attack and +%{levels.Cleric} damage on an attack once per day"',
  'Earth Domain':
    'Section=combat ' +
    'Note="Can turn air creatures and rebuke earth creatures %{charismaModifier+3} times per day"',
  'Evil Domain':'Section=magic Note="+1 caster level on Evil spells"',
  'Fire Domain':
    'Section=combat ' +
    'Note="Can turn water creatures and rebuke fire creatures %{charismaModifier+3} times per day"',
  'Good Domain':'Section=magic Note="+1 caster level on Good spells"',
  'Healing Domain':'Section=magic Note="+1 caster level on Healing spells"',
  'Knowledge Domain':
    'Section=magic,skill ' +
    'Note=' +
      '"+1 caster level on Divination spells",' +
      '"All Knowledge skills are class skills"',
  'Law Domain':'Section=magic Note="+1 caster level on Lawful spells"',
  'Luck Domain':'Section=feature Note="Can reroll a roll once per day"',
  'Magic Domain':
    'Section=magic ' +
    'Note="Can use Wizard magic devices as a level %{levels.Cleric//2>?1 + (levels.Wizard||0)} Wizard"',
  'Plant Domain':
    'Section=combat,skill ' +
    'Note=' +
      '"Can rebuke Plant creatures %{charismaModifier+3} times per day",' +
      '"Knowledge (Nature) is a class skill"',
  'Protection Domain':
    'Section=magic ' +
    'Note="Gives touched +%{levels.Cleric} on the next save within 1 hour once per day"',
  'Strength Domain':
    'Section=ability ' +
    'Note="Can gain +%{levels.Cleric} Strength for 1 rd once per day"',
  'Sun Domain':'Section=combat Note="Can destroy turned undead once per day"',
  'Travel Domain':
    'Section=ability,skill ' +
    'Note=' +
      '"Can ignore magical impediments to movement for %{casterLevels.Travel} rd per day",' +
      '"Survival is a class skill"',
  'Trickery Domain':
    'Section=skill Note="Bluff, Disguise, and Hide are class skills"',
  'War Domain':
    'Section=combat ' +
    'Note="Weapon Proficiency (%{deityFavoredWeapons})/Weapon Focus (%{deityFavoredWeapons})"',
  'Water Domain':
    'Section=combat ' +
    'Note="Can turn fire creatures and rebuke water creatures %{charismaModifier+3} times per day"',

  // Druid
  'A Thousand Faces':
    'Section=magic Note="Can change appearance at will while in normal form"',
  'Animal Companion':
    'Section=companion ' +
    'Note="Can have a special bond with an animal that has expanded abilities"',
  'Nature Sense':'Section=skill Note="+2 Knowledge (Nature)/+2 Survival"',
  "Resist Nature's Lure":
    'Section=save Note="+4 vs. the spell-like abilities of fey creatures"',
  'Spontaneous Casting (Druid)':
    'Section=magic ' +
    'Note="Can cast <i>Summon Nature\'s Ally</i> spells in place of prepared spells"',
  'Timeless Body':
    'Section=save ' +
    'Note="Suffers no additional penalties from aging and has immunity to magical aging"',
  'Trackless Step':
    'Section=ability ' +
    'Note="Can leave no traces of passage through natural surroundings"',
  'Venom Immunity':'Section=save Note="Has immunity to poison"',
  'Wild Empathy':
    'Section=skill ' +
    'Note="Can make a +%V check to use Diplomacy actions with animals; using Wild Empathy with magical beasts that have an Intelligence of 1 or 2 incurs a -4 penalty on the check"',
  'Wild Shape':
    'Section=magic ' +
    'Note="Can change into a %{levels.Druid<11?\'small\':\'tiny\'} to %{levels.Druid<8?\'medium\':levels.Druid<15?\'large\':\'huge\'} animal%{levels.Druid<12?\'\':\' or plant\'} with up to %{levels.Druid} HD, regaining %{level} hit points, for %{levels.Druid} hr %{levels.Druid>5?(levels.Druid<7?2:levels.Druid<10?3:levels.Druid<14?4:levels.Druid<18?5:6)+\' times\':\'once\'} per day%{levels.Druid>=16?\'; can assume an elemental shape \'+(levels.Druid<18?\'once\':levels.Druid<20?\'2 times\':\'3 times\')+\' per day\':\'\'}"',
  'Woodland Stride':
    'Section=ability ' +
    'Note="Can move normally through natural undergrowth without damage or impairment"',

  // Fighter
  'Bonus Feats (Fighter)':
    'Section=feature ' +
    'Note="+%V Fighter Feat%{$\'featureNotes.bonusFeats(Fighter)\'>1?\'s\':\'\'}"',

  // Monk
  'Abundant Step':
    'Section=magic ' +
    'Note="Can teleport self %{levels.Monk//2*40+400}\' once per day"',
  'Armor Class Bonus':
    'Section=combat Note="+%V Armor Class; encumbrance or armor negates"',
  'Bonus Feats (Monk)':
    'Section=feature ' +
    'Note="%V selection%{$\'featureNotes.bonusFeats(Monk)\'>1?\'s\':\'\'}"',
  'Diamond Body':'Section=save Note="Has immunity to poison"',
  'Diamond Soul':'Section=save Note="Has SR %V"',
  'Empty Body':
    'Section=magic Note="Can become ethereal for %{levels.Monk} rd per day"',
  'Evasion':
    'Section=save ' +
    'Note="Successful Reflex saves yield no damage instead of half%{saveNotes.improvedEvasion?\', and failed Reflex saves yield half damage\':\'\'}; medium or heavy armor negates"',
  'Fast Movement (Monk)':
    'Section=ability Note="+%V Speed; encumbrance or armor negates"',
  'Flurry Of Blows':
     'Section=combat ' +
     'Note="Can make %{levels.Monk<11?\'an extra attack\':\'2 extra attacks\'} during a full attack action%{levels.Monk<9?\', taking a \'+(levels.Monk<5?-2:-1)+\' penalty on all attacks that rd\':\'\'}; wearing armor negates"',
  'Improved Evasion':'Section=save Note="Has increased Evasion effects"',
  'Ki Strike':
    'Section=combat ' +
    'Note="Unarmed attacks count as magic%{levels.Monk>15 ? \', lawful, and adamantine\' : levels.Monk>9 ? \' and lawful\' : \'\'} weapons"',
  'Perfect Self':
    'Section=combat,save ' +
    'Note=' +
      '"Has DR 10/magic",' +
      '"Treated as an outsider for magic saves"',
  'Purity Of Body':'Section=save Note="Has immunity to natural diseases"',
  'Quivering Palm':
    'Section=combat ' +
    'Note="Can kill a struck foe within %{levels.Monk} days (save Fortitude DC %{10+levels.Monk//2+wisdomModifier} negates) once per week"',
  'Slow Fall':
    'Section=save ' +
     'Note="%{levels.Monk<20?\'Subtracts \'+(levels.Monk//2*10)+\\"\' from falling damage distance\\" : \'Takes no falling damage\'} when adjacent to a wall"',
  'Still Mind':'Section=save Note="+2 vs. enchantment"',
  // Timeless Body as above
  'Tongue Of The Sun And Moon':
    'Section=skill Note="Can converse with any living creature"',
  'Unarmed Strike':
    'Section=combat,combat ' +
    'Note=' +
      '"Unarmed Strike inflicts %V HP/Has the Improved Unarmed Strike feature",' +
      '"Can make an Unarmed Strike when hands are full and adds full Strength modifier to all Unarmed Strike damage"',
  'Wholeness Of Body':
    'Section=combat ' +
    'Note="Can restore %{levels.Monk*2} hit points to self per day"',

  // Paladin
  'Aura Of Courage':
    'Section=save,save ' +
    'Note=' +
      '"Has immunity to fear",' +
      '"Allies within 10\' gain +4 saves vs. fear"',
  'Aura Of Good':'Section=feature Note="Visible to <i>Detect Good</i>"',
  // Passing spell to featureRule breaks because Paladins have no caster level
  // until level 4
  'Detect Evil':
    'Section=magic ' +
    'Note="Can use <i>Detect Evil</i> effects at will" ' +
    'Spells="Detect Evil" ' +
    'SpellAbility=Charisma',
  'Divine Grace':'Section=save Note="+%V Fortitude/+%V Reflex/+%V Will"',
  'Divine Health':'Section=save Note="Has immunity to disease"',
  'Lay On Hands':
    'Section=combat ' +
    'Note="Touch restores %{levels.Paladin*charismaModifier} hit points per day; use on undead instead inflicts HP"',
  'Remove Disease':
    'Section=magic ' +
    'Note="Can use <i>Remove Disease</i> effects %{levels.Paladin>8?(levels.Paladin//3-1)+\' times\':\'once\'} per week" ' +
    'Spells="Remove Disease" ' +
    'SpellAbility=Charisma',
  'Smite Evil':
    'Section=combat ' +
    'Note="Can gain +%{charismaModifier>?0} attack and inflict +%{levels.Paladin} HP vs. an evil foe %{levels.Paladin//5>1?levels.Paladin//5+1+\' times\':\'once\'} per day"',
  'Special Mount': // Spell-like ability; no corresponding spell
    'Section=companion ' +
    'Note="Can call a celestial mount with expanded abilities and full hit points for %{levels.Paladin*2} hr once per day; death of the mount prevents another use and inflicts -1 attacks and damage for 30 days"',
  // Turn Undead as above

  // Ranger
  // Animal Companion as above
  'Camouflage':'Section=skill Note="Can use Hide in any natural terrain"',
  'Combat Style':'Section=feature Note="1 selection"',
  'Combat Style (Archery)':
    'Section=combat ' +
    'Note="Has the Rapid Shot feature; medium or heavy armor negates"',
  'Combat Style (Two-Weapon Combat)':
    'Section=combat ' +
    'Note="Has the Two-Weapon Fighting feature; medium or heavy armor negates"',
  'Combat Style Mastery':
    'Section=combat Note="Has the %V feature; medium or heavy armor negates"',
  // Evasion as above
  'Favored Enemy':
    'Section=combat,skill ' +
    'Note=' +
      '"%{combatNotes.favoredEnemy>1?\'Has \'+(combatNotes.favoredEnemy*2-1)+\' +2 weapon damage bonuses distributed among %V\':\'+2 weapon damage vs. a\'} chosen creature type%{combatNotes.favoredEnemy>1?\'s\':\'\'}",' +
      '"%{skillNotes.favoredEnemy>1?\'Has \'+(skillNotes.favoredEnemy*2-1)+\' +2 bonuses on\':\'+2\'} Bluff, Listen, Sense Motive, Spot, and Survival %{skillNotes.favoredEnemy>1?\'distributed among %V\':\'vs. a\'} chosen creature type%{skillNotes.favoredEnemy>1?\'s\':\'\'}"',
  'Hide In Plain Sight':'Section=skill Note="Can hide %V even when observed"',
  'Improved Combat Style':
    'Section=combat Note="Has the %V feature; medium or heavy armor negates"',
  'Swift Tracker':
    'Section=skill ' +
    'Note="Can track at full Speed with no penalty to Survival and at double Speed with a -10 penalty"',
  // Wild Empathy as above
  // Woodland Stride as above

  // Rogue
  'Feat (Rogue)':'Section=feature Note="+1 General Feat"',
  'Crippling Strike':
    'Section=combat ' +
    'Note="Sneak Attack also inflicts 2 points of Strength damage"',
  'Defensive Roll':
    'Section=save ' +
    'Note="Successful Reflex (DC damage) vs. a blow that would reduce hit points to or below 0 reduces the damage by half; cannot be used vs. an attack that negates Dexterity bonus to Armor Class"',
  // Evasion as above
  // Improved Evasion as above
  // Improved Uncanny Dodge as above
  'Opportunist':
    'Section=combat ' +
    'Note="Can make an AOO targeting a foe just struck by an ally once per rd"',
  'Skill Mastery':
    'Section=skill ' +
    'Note="Can take 10 despite distraction on %{(intelligenceModifier+3)*$\'features.Skill Mastery\'} chosen skills"',
  'Slippery Mind':
    'Section=save ' +
    'Note="Can attempt a second save vs. enchantment in the following rd"',
  'Sneak Attack':
    'Section=combat ' +
    'Note="R30\' Inflicts +%Vd6 HP when flanking and when the target is flat-footed or otherwise loses its Dexterity bonus to Armor Class"',
  'Special Ability':
    'Section=feature ' +
    'Note="%V selection%{featureNotes.specialAbility>1?\'s\':\'\'}"',
  // Trap Sense as above
  'Trapfinding':
    'Section=skill ' +
    'Note="Can use Search and Disable Device to find and disable DC 20+ traps"',
  // Uncanny Dodge as above

  // Sorcerer
  'Summon Familiar':
    'Section=companion ' +
    'Note="Can bond with a magical creature with expanded abilities; death of the creature inflicts a loss of %{((levels.Sorcerer||0)+(levels.Wizard||0)+(levels.Adept||0))*200} experience points (save Fortitude DC 15 half), and a new familiar cannot be summoned for a year and a day"',

  // Wizard
  'Bonus Feats (Wizard)':'Section=feature Note="+%V Wizard Feats"',
  'School Opposition (%school)':
    'Section=magic Note="Cannot learn or cast %school spells"',
  'School Opposition':
    'Section=feature ' +
    'Note="%V selection%{featureNotes.schoolOpposition>1?\'s\':\'\'}"',
  'School Specialization':'Section=feature Note="1 selection"',
  'School Specialization (%school)':
    'Section=magic,skill ' +
    'Note=' +
      '"+1 %school spell slot in each spell level",' +
      '"+2 Spellcraft (%school effects)"',
  // Summon Familiar as above

  // Expert
  'Expert Skills':
    'Section=skill Note="Can choose 10 skills to be class skills"',

  // Feats
  'Acrobatic':'Section=skill Note="+2 Jump/+2 Tumble"',
  'Agile':'Section=skill Note="+2 Balance/+2 Escape Artist"',
  'Alertness':'Section=skill Note="+2 Listen/+2 Spot"',
  'Animal Affinity':'Section=skill Note="+2 Handle Animal/+2 Ride"',
  // No note for Heavy, Light, or Medium Armor Proficiency
  'Athletic':'Section=skill Note="+2 Climb/+2 Swim"',
  'Augment Summoning':
    'Section=magic Note="Summoned creatures gain +4 Strength and Constitution"',
  'Blind-Fight':
    'Section=ability,combat ' +
    'Note=' +
      '"Can move at 3/4 Speed in darkness or poor visibility",' +
      '"Can reroll misses due to concealment, retains Dexterity bonus to Armor Class when fighting invisible attackers, and invisible attackers gain no melee attack bonus"',
  'Brew Potion':
    'Section=magic ' +
    'Note="Can create potions for known, targeted spells of up to 3rd level"',
  'Cleave':
    'Section=combat ' +
    'Note="Can make an extra attack after causing a foe to drop%{combatNotes.greatCleave?\'\':\' once per rd\'}"',
  'Combat Casting':
    'Section=skill ' +
    'Note="+4 Concentration to cast spells while on the defensive, grappling, or pinned"',
  'Combat Expertise':
    'Section=combat ' +
    'Note="Can suffer up to -%{baseAttack<?5} attacks to gain an equal dodge bonus to Armor Class until the next action"',
  'Combat Reflexes':
    'Section=combat ' +
    'Note="Can make an AOO while flat-footed%{dexterityModifier>0?\' and make \'+(dexterityModifier+1)+\' AOO per rd\':\'\'}"',
  'Craft Magic Arms And Armor':
    'Section=magic ' +
    'Note="Can create and mend magic weapons, armor, and shields"',
  'Craft Rod':'Section=magic Note="Can create magic rods"',
  'Craft Staff':'Section=magic Note="Can create magic staves"',
  'Craft Wand':
    'Section=magic Note="Can create wands for known spells of up to 4th level"',
  'Craft Wondrous Item':
    'Section=magic Note="Can create and mend miscellaneous magic items"',
  'Deceitful':'Section=skill Note="+2 Disguise/+2 Forgery"',
  'Deflect Arrows':
     'Section=combat ' +
     'Note="Can use a free hand to bat away a successful ranged attack, suffering no damage, once per rd"',
  'Deft Hands':'Section=skill Note="+2 Sleight Of Hand/+2 Use Rope"',
  'Diehard':
    'Section=combat ' +
    'Note="Can remain conscious, stable, and able to act with negative hit points; taking a standard action inflicts 1 HP"',
  'Diligent':'Section=skill Note="+2 Appraise/+2 Decipher Script"',
  'Dodge':'Section=combat Note="+1 dodge bonus to Armor Class"',
  'Empower Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 2 levels higher than normal to increase its variable effects by 50%"',
  'Endurance':
    'Section=save ' +
    'Note="+4 vs. damage from extended physical action, starvation, thirst, and suffocation/Can sleep in light or medium armor without becoming fatigued"',
  'Enlarge Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to double its range"',
  'Eschew Materials':
    'Section=magic ' +
    'Note="Can ignore inexpensive material component requirements when casting spells"',
  // No note for Exotic Weapon Proficiency
  'Extend Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to double its duration"',
  'Extra Turning':'Section=combat Note="Can Turn Undead +%V times per day"',
  'Far Shot':
    'Section=combat Note="x1.5 projectile range, x2 thrown weapon range"',
  'Forge Ring':'Section=magic Note="Can create and mend magic rings"',
  'Great Cleave':'Section=combat Note="Can use Cleave multiple times per rd"',
  'Great Fortitude':'Section=save Note="+2 Fortitude"',
  'Greater Spell Focus (%school)':'Section=magic Note="+1 Spell DC (%school)"',
  'Greater Spell Penetration':
    'Section=magic Note="+2 on checks to overcome spell resistance"',
  'Greater Two-Weapon Fighting':
    'Section=combat ' +
    'Note="Can make a third off-hand attack with a -10 attack penalty"',
  'Greater Weapon Focus (%weapon)':
    'Section=combat Note="+1 %weapon Attack Modifier"',
  'Greater Weapon Specialization (%weapon)':
    'Section=combat Note="+2 %weapon Damage Modifier"',
  'Heighten Spell':
    'Section=magic Note="Can cast spells at a higher than normal level"',
  'Improved Bull Rush':
    'Section=combat ' +
    'Note="+4 on Bull Rush attempts, and they provoke no AOO from the target"',
  'Improved Counterspell':
    'Section=magic ' +
    'Note="Can counterspell using a higher-level spell from the same school"',
  'Improved Critical (%weapon)':'Section=combat Note="x2 %weapon Threat Range"',
  'Improved Disarm':
    'Section=combat ' +
    'Note="+4 on Disarm attempts, they provoke no AOO, and the target cannot attempt to Disarm on failure"',
  'Improved Familiar':'Section=companion Note="Has expanded familiar choices"',
  'Improved Feint':'Section=combat Note="Can Feint as a move action"',
  'Improved Grapple':
    'Section=combat Note="+4 on Grapple attempts, and they provoke no AOO"',
  'Improved Overrun':
    'Section=combat ' +
    'Note="+4 on Overrun attempts, and the target cannot avoid them"',
  'Improved Initiative':'Section=combat Note="+4 Initiative"',
  'Improved Precise Shot':
    'Section=combat ' +
    'Note="Ranged attacks ignore partial cover or concealment, and ranged attacks on a grappled target never hit another in the grapple"',
  'Improved Shield Bash':
    'Section=combat ' +
    'Note="Retains shield bonus to Armor Class when using Shield Bash"',
  'Improved Sunder':
    'Section=combat Note="+4 on Sunder attempts, and they provoke no AOO"',
  'Improved Trip':
    'Section=combat ' +
    'Note="+4 on Trip attempts, they provoke no AOO, and a successful Trip allows an immediate attack on the target"',
  'Improved Turning':'Section=combat Note="+1 Turning Level"',
  'Improved Two-Weapon Fighting':
    'Section=combat Note="Can make a second off-hand attack with a -5 penalty"',
  'Improved Unarmed Strike':
    'Section=combat ' +
    'Note="Unarmed strikes provoke no AOO and can inflict lethal damage"',
  'Investigator':'Section=skill Note="+2 Gather Information/+2 Search"',
  'Iron Will':'Section=save Note="+2 Will"',
  'Leadership':
    'Section=feature Note="Can attract companions and devoted followers"',
  'Lightning Reflexes':'Section=save Note="+2 Reflex"',
  'Magical Aptitude':'Section=skill Note="+2 Spellcraft/+2 Use Magic Device"',
  'Manyshot':
    'Section=combat ' +
    'Note="R30\' Can fire up to %{(baseAttack+4)//5} arrows simultaneously at a single target with a -2 attack penalty per arrow"',
  // No note for Martial Weapon Proficiency
  'Maximize Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 3 levels higher than normal to maximize all of its variable effects"',
  'Mobility':
    'Section=combat Note="+4 dodge bonus to Armor Class vs. movement AOO"',
  'Mounted Archery':
    'Section=combat ' +
    'Note="Reduces the mounted ranged weapon attack penalty to -2 during a double move and -4 during a run"',
  'Mounted Combat':
    'Section=combat ' +
    'Note="Can use a reaction and a successful Ride skill check (DC foe attack roll) to negate damage to mount once per rd"',
  'Natural Spell':'Section=magic Note="Can cast spells during Wild Shape"',
  'Negotiator':'Section=skill Note="+2 Diplomacy/+2 Sense Motive"',
  'Nimble Fingers':'Section=skill Note="+2 Disable Device/+2 Open Lock"',
  'Persuasive':'Section=skill Note="+2 Bluff/+2 Intimidate"',
  'Point-Blank Shot':
    'Section=combat Note="+1 ranged attacks and damage within 30\'"',
  'Power Attack':
    'Section=combat ' +
    'Note="Can suffer up to -%{baseAttack} attacks for an equal damage bonus for 1 rd; the damage bonus is doubled when attacking two-handed"',
  'Precise Shot':
    'Section=combat Note="Suffers no penalty from shooting into a melee"',
  'Quick Draw':
    'Section=combat ' +
    'Note="Can draw a weapon as a free action and throw weapons at the full attack rate"',
  'Quicken Spell':
    'Section=magic ' +
    'Note="Once per rd, can cast a spell with a casting time of up to 1 rd as a free action, using a spell slot 4 levels higher than normal"',
  'Rapid Reload (Hand)':
    'Section=combat Note="Can reload a hand crossbow as a free action"',
  'Rapid Reload (Heavy)':
    'Section=combat Note="Can reload a heavy crossbow as a move action"',
  'Rapid Reload (Light)':
    'Section=combat Note="Can reload a light crossbow as a free action"',
  'Rapid Shot':
    'Section=combat ' +
    'Note="Can make an extra ranged attack during a full attack, suffering a -2 penalty on all ranged attacks during the rd"',
  'Ride-By Attack':
    'Section=combat ' +
    'Note="Can move before and after a mounted attack without provoking AOO, moving in total up to double the normal mounted Speed"',
  'Run':
    'Section=ability,combat,skill ' +
    'Note=' +
      '"+1 Run Speed Multiplier",' +
      '"Retains Dexterity bonus to Armor Class while running",' +
      '"+4 running Jump"',
  'Scribe Scroll':'Section=magic Note="Can create scrolls for known spells"',
  'Self-Sufficient':'Section=skill Note="+2 Heal/+2 Survival"',
  // No note for Shield Proficiency
  'Shot On The Run':
    'Section=combat ' +
    'Note="Can move before and after a ranged attack, moving up to %{speed}\' total"',
  'Silent Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to cast it without verbal components"',
  // No note for Simple Weapon Proficiency
  'Skill Focus (%skill)':'Section=skill Note="+3 %skill"',
  'Snatch Arrows':
    'Section=combat ' +
    'Note="Can use Deflect Arrows to catch ranged weapons, and can make an immediate attack with a caught thrown weapon"',
  'Spell Focus (%school)':'Section=magic Note="+1 Spell DC (%school)"',
  'Spell Mastery':
    'Section=magic ' +
    'Note="Can prepare %{$\'features.Spell Mastery\'*intelligenceModifier} chosen spell%{$\'features.Spell Mastery\'>1||intelligenceModifier>1?\'s\':\'\'} without using a spellbook"',
  'Spell Penetration':
    'Section=magic Note="+2 on checks to overcome spell resistance"',
  'Spirited Charge':
    'Section=combat ' +
    'Note="Attacks during a charge inflict double damage, or triple damage with a lance"',
  'Spring Attack':
    'Section=combat ' +
    'Note="Can move before and after a melee attack without provoking an AOO from the target, moving up to %{speed}\' total"',
  'Stealthy':'Section=skill Note="+2 Hide/+2 Move Silently"',
  'Still Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 1 level higher than normal to cast it without somatic components"',
  'Stunning Fist':
    'Section=combat ' +
    'Note="Unarmed Strike can inflict stunned for 1 rd (save Fortitude DC %{10+level//2+wisdomModifier} negates) %{(levels.Monk||0)+(level-(levels.Monk||0))//4>1?(levels.Monk||0)+(level-(levels.Monk||0))//4+\' times\':\'once\'} per day"',
  'Toughness':'Section=combat Note="+%V Hit Points"',
  // No note for Tower Shield Proficiency
  'Track':'Section=skill Note="Can use Survival to follow creatures\' trails"',
  'Trample':
    'Section=combat ' +
    'Note="Mounted Overrun targets cannot avoid them, and a successful mounted Overrun allows the mount to make a hoof attack vs. the target"',
  'Two-Weapon Defense':
    'Section=combat ' +
    'Note="+1 shield bonus to Armor Class when wielding two weapons, or +2 if fighting defensively"',
  'Two-Weapon Fighting':
    'Section=combat ' +
    'Note="Reduces the attack penalties when fighting with a weapon in each hand by 2 for the primary hand and 6 for the off hand"',
  'Weapon Finesse':
    'Section=combat ' +
    'Note="+%{dexterityModifier-strengthModifier} light melee weapon, rapier, whip, and spiked chain attacks (uses Dexterity instead of Strength)"',
  'Weapon Focus (%weapon)':'Section=combat Note="+1 %weapon Attack Modifier"',
  'Weapon Specialization (%weapon)':
    'Section=combat Note="+2 %weapon Damage Modifier"',
  'Whirlwind Attack':
    'Section=combat ' +
    'Note="Can use a full attack action to make 1 attack vs. each foe within reach"',
  'Widen Spell':
    'Section=magic ' +
    'Note="Can cast a spell using a spell slot 3 levels higher than normal to double its area of affect"',

  // Companions and familiars
  'Alertness (Companion)':
    'Section=skill Note="+2 Listen and Spot when companion is within reach"',
  'Bonus Tricks':
    'Section=companion ' +
    'Note="Companion can learn %{companionMasterLevel//3+1} additional tricks, requiring no training time or Handle Animal checks"',
  'Celestial Familiar':
    'Section=companion ' +
    'Note="Companion can use Smite Evil (+%{familiarStats.HD} HP) once per day and has%{familiarStats.HD<4?\'\':\'DR 10/magic,\'} 60\' darkvision and resistance %{((familiarStats.HD+7)//8)*5} to acid, cold, and electricity"',
  'Command Like Creatures':
    'Section=companion ' +
    'Note="Can use <i>Command</i> effects (requires a successful DC 21 Concentration check if being ridden) targeting similar creatures (save Will DC %{levels.Paladin//2 + charismaModifier + 10} negates) %{levels.Paladin>3?levels.Paladin//2+\' times\':\'once\'} per day"',
  'Spell Resistance (Companion)':'Section=companion Note="Companion has SR %V"',
  'Deliver Touch Spells':
    'Section=companion ' +
    'Note="Can use companion to deliver touch spells if in contact when the spell is cast"',
  'Devotion':'Section=companion Note="Companion has +4 Will vs. enchantment"',
  'Empathic Link':
    'Section=companion ' +
    'Note="Can communicate emotions with companion up to 1 mile"',
  'Evasion (Companion)':
    'Section=companion ' +
    'Note="Successful Reflex saves by companion yield no damage instead of half%{$\'companionNotes.improvedEvasion(Companion)\'?\', and failed Reflex saves yield half damage\':\'\'}"',
  'Familiar Bat':'Section=skill Note="+3 Listen"',
  'Familiar Cat':'Section=skill Note="+3 Move Silently"',
  'Familiar Hawk':'Section=skill Note="+3 Spot in bright light"',
  'Familiar Lizard':'Section=skill Note="+3 Climb"',
  'Familiar Owl':'Section=skill Note="+3 Spot in shadows"',
  'Familiar Rat':'Section=save Note="+2 Fortitude"',
  'Familiar Raven':'Section=skill Note="+3 Appraise"',
  'Familiar Tiny Viper':'Section=skill Note="+3 Bluff"',
  'Familiar Toad':'Section=combat Note="+3 Hit Points"',
  'Familiar Weasel':'Section=save Note="+2 Reflex"',
  'Fiendish Familiar':
    'Section=companion ' +
    'Note="Companion can use Smite Good (+%{familiarStats.HD} HP) once per day and has%{familiarStats.HD<4?\'\':\' DR 10/magic,\'} 60\' darkvision and resistance %{((familiarStats.HD+7)//8)*5} to acid, cold, and electricity"',
  'Improved Evasion (Companion)':
    'Section=companion Note="Has increased Evasion (Companion) effects"',
  'Improved Speed':'Section=companion Note="+10 companion Speed"',
  'Link':
    'Section=skill ' +
    'Note="+4 Handle Animal and Wild Empathy with companion, and can command companion as a free action"',
  'Multiattack':
    'Section=companion ' +
    'Note="Reduces the penalty for additional attacks to -2 or gives a second attack at -5"',
  'Scry On Familiar':
    'Section=companion ' +
    'Note="Can view companion once per day" ' +
    'Spells=Scrying ' +
    'SpellAbility=Charisma',
  'Share Saving Throws':'Section=companion Note="+%1 Fort/+%2 Ref/+%3 Will"',
  'Share Spells':
    'Section=companion ' +
    'Note="Can cast a personal spell on an adjacent companion and have a targeted spell cast on self also affect a companion while it is within 5\'"',
  'Speak With Animals Of Its Kind':
    'Section=companion Note="Companion can communicate with similar creatures"',
  'Speak With Master':
    'Section=companion ' +
    'Note="Can talk with companion in a shared, secret language"',

  // Prestige Classes

  // Adept
  // Summon Familiar as above

  // Arcane Archer
  'Arrow Of Death': // Spell-like ability; no corresponding spell
    'Section=combat ' +
    'Note="Can spend a day to create a special arrow that kills its target (save Fortitude DC 20 negates)"',
  'Enhance Arrow':
    'Section=combat ' +
    'Note="Arrows are +%{($\'levels.Arcane Archer\'+1)//2} magic weapons"',
  'Imbue Arrow': // Spell-like ability; no corresponding spell
    'Section=magic Note="Can shoot an arrow and center a spell where it lands"',
  'Hail Of Arrows': // Spell-like ability; no corresponding spell
    'Section=combat ' +
    'Note="Can fire arrows at %{$\'levels.Arcane Archer\'} targets simultaneously once per day"',
  'Phase Arrow': // Spell-like ability; no corresponding spell
    'Section=combat ' +
    'Note="Can shoot an arrow that passes through normal obstacles, negating cover, concealment, and armor, once per day"',
  'Seeker Arrow': // Spell-like ability; no corresponding spell
    'Section=combat ' +
    'Note="Can shoot an arrow that maneuvers to a target, negating cover and concealment, once per day"',

  // Arcane Trickster
  // N.B.: assume that the Arcane Trickster base class is arcane, not divine
  'Arcane Caster Level Bonus':
    'Section=magic ' +
    'Note="+%V arcane base class level for spells known and spells per day"',
  'Impromptu Sneak Attack':
    'Section=combat ' +
    'Note="Can declare any melee attack or ranged attack within 30\' a Sneak Attack %{$\'levels.Arcane Trickster\'>7?\'2 times\':\'once\'} per day"',
  'Ranged Legerdemain':
    'Section=skill ' +
    'Note="Can use a choice of Disable Device, Open Lock, or Sleight Of Hand at a range of 30\', increasing the DC by 5, %{$\'levels.Arcane Trickster\'>8?\'3 times\':$\'levels.Arcane Trickster\'>4?\'2 times\':\'once\'} per day"',
  // Sneak Attack as above

  // Archmage
  'Arcane Fire':
    'Section=magic ' +
    'Note="R%{400+40*levels.Archmage}\' Can expend a prepared arcane spell to make a ranged touch attack that inflicts %{levels.Archmage}d6 HP fire + 1d6 HP fire per spell level; costs a 9th-level spell slot to acquire"',
  // Arcane Caster Level Bonus as above
  'Arcane Reach':
    'Section=magic ' +
    'Note="Can cast touch spells using a R%{$\'features.Arcane Reach\'>1?60:30}\' ranged touch attack; costs a 7th-level spell slot to acquire"',
  'High Arcana':
    'Section=feature ' +
    'Note="%V selections; requires sacrificing an equal number of spell slots"',
  'Mastery Of Counterspelling':
    'Section=magic ' +
    'Note="Successful counterspell turns the effect back on the caster; costs a 7th-level spell slot to acquire"',
  'Mastery Of Elements':
    'Section=magic ' +
    'Note="Can change the energy type of acid, cold, fire, electricity, and sonic spells; costs an 8th-level spell slot to acquire"',
  'Mastery Of Shaping':
    'Section=magic ' +
    'Note="Can include 5\' cube or larger spaces in a spell effect area that are unaffected by it; costs a 6th-level spell slot to acquire"',
  'Spell Power':
    'Section=magic ' +
    'Note="+%V caster level for spell effects; costs a 5th-level spell slot to acquire"',
  'Spell-Like Ability':
    'Section=magic ' +
    'Note="Can sacrifice a spell slot to invoke a chosen spell as a spell-like ability 2 times per day, or 3 or 4 times per day by by sacrificing a spell slot 3 or 6 levels higher than the spell%{levels.Archmage?\'; costs a 5th-level spell slot to acquire\':\'\'}"',

  // Assassin
  'Death Attack':
    'Section=combat ' +
    'Note="Sneak Attack with a melee weapon after 3 rd of study inflicts a choice of death or paralysis for 1d6+%{levels.Assassin} rd (save Fortitude DC %{10+levels.Assassin+intelligenceModifier} negates)"',
  // Hide In Plain Sight as above
  // Improved Uncanny Dodge as above
  'Poison Use':
    'Section=combat ' +
    'Note="Has no risk of self-poisoning when applying poison to a weapon"',
  'Save Bonus Against Poison':
    'Section=save Note="+%{levels.Assassin//2} vs. poison"',
  // Sneak Attack as above
  // Uncanny Dodge as above

  // Blackguard
  'Aura Of Despair':'Section=combat Note="R10\' Foes suffer -2 on all saves"',
  'Aura Of Evil':'Section=feature Note="Visible to <i>Detect Evil</i>"',
  'Blood Bond':
    'Section=companion ' +
    'Note="Gains +2 attacks, checks, and saves when seeing master threatened"',
  'Command Undead':
    'Section=combat Note="Can rebuke undead as a level %V Cleric"',
  'Dark Blessing':'Section=save Note="+%V Fortitude/+%V Reflex/+%V Will"',
  'Detect Good':
    'Section=magic ' +
    'Note="Can use <i>Detect Good</i> effects at will" ' +
    'Spells="Detect Good" ' +
    'SpellAbility=Charisma',
  'Fiendish Servant':
    'Section=companion ' +
    'Note="Can have a special bond with an animal that has expanded abilities"',
  'Fiendish Summoning':
    'Section=magic ' +
    'Note="Can use <i>Summon Monster I</i> as a level %{levels.Blackguard*2} caster to summon an evil creature once per day" ' +
    'Spells="Summon Monster I" ' +
    'SpellAbility=Charisma',
  'Lay On Hands (Blackguard)':
    'Section=magic ' +
    'Note="Can use touch to heal %{levels.Blackguard*charismaModifier} hit points per day to self or servant"',
  // Poison Use as above
  'Smite Good':
    'Section=combat ' +
    'Note="Can gain +%1 attack and inflict +%2 HP vs. a good foe %{%V>1?\'%V times\':\'once\'} per day"',
  'Undead Companion':
    'Section=feature ' +
    'Note="Has an unturnable undead servant with fiendish servant abilities"',

  // Dragon Disciple
  'Ability Boost':
    'Section=ability ' +
    'Note="+%{$\'levels.Dragon Disciple\'>3?4:2} Strength%{$\'levels.Dragon Disciple\'>5?\'/+2 Constitution\':\'\'}%{$\'levels.Dragon Disciple\'>7?\'/+2 Intelligence\':\'\'}"',
  'Blindsense':'Section=skill Note="R%V\' Can detect unseen creatures"',
  'Bonus Spells':
    'Section=magic Note="Has %V additional spell slots of a choice of levels"',
  'Breath Weapon':
    'Section=combat ' +
    'Note="Can use breath to inflict %{$\'levels.Dragon Disciple\'<7?2:$\'levels.Dragon Disciple\'<10?4:6}d8 HP (save Reflex DC %{$\'levels.Dragon Disciple\'+constitutionModifier+10} half) in a line or cone once per day"',
  'Claws And Bite':'Section=combat Note="Can attack with claws and bite"',
  'Dragon Apotheosis':
    'Section=ability,feature,save ' +
    'Note="+4 Strength/+2 Charisma",' +
         '"Has the Darkvision and Low-Light Vision features",' +
         '"Immune to sleep, paralysis, and breath weapon energy"',
  'Natural Armor Increase':
    'Section=combat Note="+%V natural armor bonus to Armor Class"',
  'Wings':'Section=ability Note="Has a %{speed}\' fly Speed"',

  // Duelist
  'Acrobatic Charge':'Section=combat Note="Can charge in difficult terrain"',
  'Canny Defense':
    'Section=combat ' +
    'Note="+%{intelligenceModifier>?0<?levels.Duelist} Dexterity bonus to Armor Class when unarmored with no shield and wielding a melee weapon"',
  // Deflect Arrows as above
  'Elaborate Parry':
    'Section=combat ' +
    'Note="+%{levels.Duelist} dodge bonus to Armor Class when fighting defensively"',
  'Enhanced Mobility':
    'Section=combat Note="+4 Armor Class vs. movement AOO when unarmored with no shield"',
  'Grace':'Section=save Note="+2 Reflex when unarmored with no shield"',
  'Improved Reaction':'Section=combat Note="+%V Initiative"',
  'Precise Strike':
    'Section=combat ' +
    'Note="Light and one-handed piercing weapons inflict +%{levels.Duelist//5}d6 HP; holding a shield or a second weapon negates"',

  // Dwarven Defender
  'Armor Class Bonus (Dwarven Defender)':
    'Section=combat Note="+%V dodge bonus to Armor Class"',
  // Damage Reduction as above
  'Defensive Stance':
    'Section=combat ' +
    'Note="Can gain +2 Strength, +4 Constitution, +2 saves, and a +4 dodge bonus to Armor Class while unmoving for %{5+constitutionModifier} rd %{$\'levels.Dwarven Defender\'>2?($\'levels.Dwarven Defender\'+1)//2+\' times\':\'once\'} per day; suffers -2 Strength afterward until the end of the encounter"',
  'Mobile Defense':
    'Section=combat ' +
    'Note="Can take a 5\' step each rd while using Defensive Stance"',
  // Improved Uncanny Dodge as above
  // Trap Sense as above
  // Uncanny Dodge as above

  // Eldritch Knight
  // Arcane Caster Level Bonus as above
  'Bonus Feat (Eldritch Knight)':'Section=feature Note="+1 Fighter Feat"',

  // Hierophant
  'Blast Infidel':
    'Section=magic ' +
    'Note="Negative energy spells cast on targets with an opposed alignment have the maximum effect"',
  'Divine Power Bonus':
    'Section=magic Note="+%V caster level for divine spell effects"',
  'Divine Reach':
    'Section=magic ' +
    'Note="Can cast touch spells using a R%{$\'features.Divine Reach\'>1?60:30}\' ranged touch"',
  'Faith Healing':
    'Section=magic ' +
    'Note="Healing spells cast on targets with the same alignment have the maximum effect"',
  'Gift Of The Divine':
    'Section=combat ' +
    'Note="Can transfer some daily uses of turn or rebuke undead to another for 1-7 days"',
  'Mastery Of Energy':
    'Section=combat Note="+4 undead turning checks and damage"',
  'Metamagic Feat':'Section=feature Note="+1 General Feat (Metamagic)"',
  'Power Of Nature':
    'Section=magic ' +
    'Note="Can transfer a druid feature to another for 1-7 days"',
  'Special Ability (Hierophant)':
    'Section=feature ' +
    'Note="%V selection%{$\'featureNotes.specialAbility(Hierophant)\'>1?\'s\':\'\'}"',
  // Spell Power as above
  // Spell-Like Ability as above

  // Horizon Walker
  'Terrain Mastery':
    'Section=combat,feature ' +
    'Note=' +
      '"+1 attacks and damage vs. creatures native to selected terrains",' +
      '"%V selection%{featureNotes.terrainMastery>1?\'s\':\'\'}"',
  'Terrain Mastery (Aligned)':
    'Section=ability Note="Can mimic the dominant alignment of any plane"',
  'Terrain Mastery (Aquatic)':
    'Section=ability,skill ' +
    'Note=' +
      '"+10 swim Speed",' +
      '"+4 Swim"',
  'Terrain Mastery (Cavernous)':
    'Section=feature Note="Has the Tremorsense feature"',
  'Terrain Mastery (Cold)':'Section=save Note="Has resistance 20 to cold"',
  'Terrain Mastery (Desert)':
    'Section=save,save ' +
    'Note=' +
      '"Has immunity to fatigue",' +
      '"Exhaustion effects inflict fatigue instead"',
  'Terrain Mastery (Fiery)':'Section=save Note="Has resistance 20 to fire"',
  'Terrain Mastery (Forest)':'Section=skill Note="+4 Hide"',
  'Terrain Mastery (Hills)':'Section=skill Note="+4 Listen"',
  'Terrain Mastery (Marsh)':'Section=skill Note="+4 Move Silently"',
  'Terrain Mastery (Mountains)':
    'Section=ability,skill ' +
    'Note=' +
      '"+10 climb Speed",' +
      '"+4 Climb"',
  'Terrain Mastery (Plains)':'Section=skill Note="+4 Spot"',
  'Terrain Mastery (Shifting)':
    'Section=magic ' +
    'Note="Can use <i>Dimension Door</i> effects every 1d4 rd" ' +
    'Spells="Dimension Door" ' +
    'SpellAbility=Charisma',
  'Terrain Mastery (Underground)':'Section=feature Note="+60\' Darkvision"',
  'Terrain Mastery (Weightless)':
    'Section=ability,combat ' +
    'Note=' +
      '"+30\' fly Speed on planes lacking gravity",' +
      '"+1 attacks and damage vs. astral, elemental air, and ethereal creatures"',
  'Tremorsense':
    'Section=feature ' +
    'Note="R30\' Can detect creatures via vibrations in the ground"',

  // Loremaster
  'Applicable Knowledge':'Section=feature Note="+1 General Feat"',
  'Bonus Languages':'Section=skill Note="+%V Language Count"',
  'Caster Level Bonus':
    'Section=magic ' +
    'Note="+%V base class level for spells known and spells per day"',
  'Dodge Trick':'Section=combat Note="+1 dodge bonus to Armor Class"',
  'Greater Lore':
    'Section=magic ' +
    'Note="Can use <i>Identify</i> effects at will" ' +
    'Spells=Identify ' +
    'SpellAbility=Charisma',
  'Instant Mastery':
    'Section=skill Note="+4 ranks in a choice of untrained skill"',
  'Lore':
    'Section=skill ' +
    'Note="Can make a +%V check for knowledge of notable people, items, and places"',
  'More Newfound Arcana':'Section=magic Note="+1 level 2 spell slot"',
  'Newfound Arcana':'Section=magic Note="+1 level 1 spell slot"',
  'Secret':
    'Section=feature Note="%V selection%{featureNotes.secret>1?\'s\':\'\'}"',
  'Secret Health':'Section=combat Note="+3 Hit Points"',
  'Secret Knowledge Of Avoidance':'Section=save Note="+2 Reflex"',
  'Secrets Of Inner Strength':'Section=save Note="+2 Will"',
  'The Lore Of True Stamina':'Section=save Note="+2 Fortitude"',
  'True Lore':
    'Section=magic ' +
    'Note="Can use <i>Legend Lore</i> or <i>Analyze Dweomer</i> effects once per day" ' +
    'Spells="Legend Lore","Analyze Dweomer" ' +
    'SpellAbility=Charisma',
  'Weapon Trick':'Section=combat Note="+1 Melee Attack/+1 Ranged Attack"',

  // Mystic Theurge
  // Arcane Caster Level Bonus as above
  'Divine Caster Level Bonus':
    'Section=magic ' +
    'Note="+%V divine base class level for spells known and spells per day"',

  // Shadowdancer
  // Darkvision as above
  // Defensive Roll as above
  // Evasion as above
  // Hide In Plain Sight as above
  // Improved Evasion as above
  // Improved Uncanny Dodge as above
  'Shadow Illusion':
    'Section=magic ' +
    'Note="Can use <i>Silent Image</i> effects once per day" ' +
    'Spells="Silent Image" ' +
    'SpellAbility=Charisma',
  'Shadow Jump':
    'Section=magic Note="Can teleport between shadows %V\' per day"',
  // Slippery Mind as above
  'Summon Shadow':
    'Section=magic ' +
    'Note="Can summon an unturnable %{levels.Shadowdancer//3*2+1} HD shadow companion; destruction of the creature inflicts a loss of %{levels.Shadowdancer*200} experience points (save Fortitude DC 15 half), and a new shadow cannot be summoned for 30 days"',
  // Uncanny Dodge as above

  // Thaumaturgist
  // Augment Summoning as above
  'Contingent Conjuration':
    'Section=magic ' +
    'Note="Can use <i>Contingency</i> effects on summoning spells" ' +
    'Spells=Contingency ' +
    'SpellAbility=Charisma',
  'Extended Summoning':
    'Section=magic Note="Summoning spells have double their normal durations"',
  'Improved Ally':
    'Section=skill ' +
    'Note="Successful Diplomacy check gives service from a co-aligned planar ally at half the usual cost"',
  'Planar Cohort':
    'Section=magic ' +
    'Note="Summoned creature serves as a loyal assistant to advance an important cause"'

};
SRD35.GOODIES = {
  'Armor':
    // N.B. Pattern uses a negative lookbehind to exclude "natural armor" and
    // "bonus to armor", since those has their own entries
    'Pattern="([-+]\\d+).*\\b(?:(?<!(natural|bonus to)\\s+)armor(?:\\s+class)?|AC)\\b|\\b(?:(?<!natural\\s+)armor(?:\\s+class)?|AC)\\s+([-+]\\d+)" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassArmorEnhancementModifier ' +
    'Section=combat Note="%V armor enhancement bonus to Armor Class"',
  'Charisma':
    'Pattern="([-+]\\d+)\\s+cha(?:risma)?\\b|\\bcha(?:risma)?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=charisma ' +
    'Section=ability Note="%V Charisma"',
  'Companion Armor':
    'Pattern="\\b(?:armor(?:\\s+class)?|AC)\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.AC ' +
    'Section=companion Note="%V AC"',
  'Companion Attack':
    'Pattern="\\battack\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Melee ' +
    'Section=ability Note="%V Fortitude"',
  'Companion Charisma':
    'Pattern="\\bcha(?:risma)?\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Cha ' +
    'Section=companion Note="%V Charisma"',
  'Companion Constitution':
    'Pattern="\\bcon(?:stitution)?\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Con ' +
    'Section=companion Note="%V Constitution"',
  'Companion Dexterity':
    'Pattern="\\bdex(?:terity)?\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Dex ' +
    'Section=companion Note="%V Dexterity"',
  'Companion Fortitude':
    'Pattern="\\bfortitude\\s+save\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute="animalCompanionStats.Save Fort" ' +
    'Section=companion Note="%V Fortitude"',
  'Companion Initiative':
    'Pattern="\\binitiative\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Initiative ' +
    'Section=companion Note="%V Initiative"',
  'Companion Intelligence':
    'Pattern="\\bint(?:elligence)?\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Int ' +
    'Section=companion Note="%V Intelligence"',
  'Companion Reflex':
    'Pattern="\\breflex\\s+save\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute="animalCompanionStats.Save Ref" ' +
    'Section=companion Note="%V Reflex"',
  'Companion Strength':
    'Pattern="\\bstr(?:ength)?\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Str ' +
    'Section=companion Note="%V Strength"',
  'Companion Tricks':
    'Pattern="\\btricks\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Tricks ' +
    'Section=companion Note="%V Tricks"',
  'Companion Will':
    'Pattern="\\bwill\\s+save\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute="animalCompanionStats.Save Will" ' +
    'Section=companion Note="%V Will"',
  'Companion Wisdom':
    'Pattern="\\bwis(?:dom)?\\s*\\((?:animal\\s+)?companion\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=animalCompanionStats.Wis ' +
    'Section=companion Note="%V Wisdom"',
  'Constitution':
    'Pattern="([-+]\\d+)\\s+con(?:stitution)?\\b|\\bcon(?:stitution+)?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=constitution ' +
    'Section=ability Note="%V Constitution"',
  'Deflection':
    'Pattern="([-+]\\d+)\\s+deflection\\s+bonus\\s+to\\s+armor" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassDeflectionModifier ' +
    'Section=combat Note="%V deflection bonus to Armor Class"',
  'Dexterity':
    'Pattern="([-+]\\d+)\\s+dex(?:terity)?\\b|\\bdex(?:terity)?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=dexterity ' +
    'Section=ability Note="%V Dexterity"',
  'Dodge':
    'Pattern="([-+]\\d+)\\s+dodge\\s+bonus\\s+to\\s+armor" ' +
    'Effect=addOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassDodgeModifier ' +
    'Section=combat Note="%V dodge bonus to Armor Class"',
  'Familiar Armor':
    'Pattern="\\b(?:armor(?:\\s+class)?|AC)\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.AC ' +
    'Section=companion Note="%V AC"',
  'Familiar Attack':
    'Pattern="\\battack\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Melee ' +
    'Section=ability Note="%V Fortitude"',
  'Familiar Charisma':
    'Pattern="\\bcha(?:risma)?\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Cha ' +
    'Section=companion Note="%V Charisma"',
  'Familiar Constitution':
    'Pattern="\\bcon(?:stitution)?\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Con ' +
    'Section=companion Note="%V Constitution"',
  'Familiar Dexterity':
    'Pattern="\\bdex(?:terity)?\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Dex ' +
    'Section=companion Note="%V Dexterity"',
  'Familiar Fortitude':
    'Pattern="\\bfortitude\\s+save\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute="familiarStats.Save Fort" ' +
    'Section=companion Note="%V Fortitude"',
  'Familiar Initiative':
    'Pattern="\\binitiative\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Initiative ' +
    'Section=companion Note="%V Initiative"',
  'Familiar Intelligence':
    'Pattern="\\bint(?:elligence)?\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Int ' +
    'Section=companion Note="%V Intelligence"',
  'Familiar Reflex':
    'Pattern="\\breflex\\s+save\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute="familiarStats.Save Ref" ' +
    'Section=companion Note="%V Reflex"',
  'Familiar Strength':
    'Pattern="\\bstr(?:ength)?\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Str ' +
    'Section=companion Note="%V Strength"',
  'Familiar Will':
    'Pattern="\\bwill\\s+save\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute="familiarStats.Save Will" ' +
    'Section=companion Note="%V Will"',
  'Familiar Wisdom':
    'Pattern="\\bwis(?:dom)?\\s*\\(familiar\\)\\s*([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1" ' +
    'Attribute=familiarStats.Wis ' +
    'Section=companion Note="%V Wisdom"',
  'Fighter Feat Count':
    'Pattern="([-+]\\d+)\\s+fighter\\s+feat\\b|\\bfighter\\s+feat\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=featCount.Fighter ' +
    'Section=feature Note="%V Fighter Feat"',
  'Fortitude':
    'Pattern="([-+]\\d+)\\s+fortitude\\s+save\\b|\\bfortitude\\s+save\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=save.Fortitude ' +
    'Section=save Note="%V Fortitude"',
  'General Feat Count':
    'Pattern="([-+]\\d+)\\s+general\\s+feat\\b|\\bgeneral\\s+feat\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=featCount.General ' +
    'Section=feature Note="%V General Feat"',
  'Initiative':
    'Pattern="([-+]\\d+)\\s+initiative\\b|\\binitiative\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=initiative ' +
    'Section=combat Note="%V Initiative"',
  'Insight':
    'Pattern="([-+]\\d+)\\s+insight\\s+bonus\\s+to\\s+armor" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassInsightModifier ' +
    'Section=combat Note="%V insight bonus to Armor Class"',
  'Intelligence':
    'Pattern="([-+]\\d+)\\s+int(?:elligence)?\\b|\\bint(?:elligence)?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=intelligence ' +
    'Section=ability Note="%V Intelligence"',
  'Language Count':
    'Pattern="([-+]\\d+)\\s+language\\s+count\\b|\\blanguage\\s+count\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=languageCount ' +
    'Section=skill Note="%V Languages"',
  'Luck':
    'Pattern="([-+]\\d+)\\s+luck\\s+bonus\\s+to\\s+armor" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassLuckModifier ' +
    'Section=combat Note="%V luck bonus to Armor Class"',
  'Masterwork Armor':
    'Pattern="\\bmasterwork\\b.*\\s+armor\\b|[-+]\\d+.*\\barmor\\b|\\barmor\\s+[-+]\\d+" ' +
    'Effect=add ' +
    'Value=1 ' +
    'Attribute=skillNotes.armorSkillCheckPenalty ' +
    'Section=skill Note="Reduces skill check penalty by 1"',
  'Masterwork Shield':
    'Pattern="\\bmasterwork\\b.*\\s+shield|[-+]\\d+.*\\bshield\\b|\\bshield\\s+[-+]\\d+" ' +
    'Effect=add ' +
    'Value=1 ' +
    'Attribute=skillNotes.armorSkillCheckPenalty ' +
    'Section=skill Note="Reduces skill check penalty by 1"',
  'Natural Armor':
    'Pattern="([-+]\\d+).*\\bnatural\\s+armor\\b|\\bnatural\\s+armor\\s+([-+]\\d+)" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassNaturalArmorEnhancementModifier ' +
    'Section=combat Note="%V natural armor enhancement bonus to Armor Class"',
  'Profane':
    'Pattern="([-+]\\d+)\\s+profane\\s+bonus\\s+to\\s+armor" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassProfaneModifier ' +
    'Section=combat Note="%V profane bonus to Armor Class"',
  'Protection':
    'Pattern="(\\+\\d+).*\\bprotection\\b|\\bprotection\\s+(\\+\\d+)" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassDeflectionModifier ' +
    'Section=combat Note="%V deflection bonus to Armor Class"',
  'Reflex':
    'Pattern="([-+]\\d+)\\s+reflex\\s+save\\b|\\breflex\\s+save\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=save.Reflex ' +
    'Section=save Note="%V Reflex"',
  'Sacred':
    'Pattern="([-+]\\d+)\\s+sacred\\s+bonus\\s+to\\s+armor" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassSacredModifier ' +
    'Section=combat Note="%V sacred bonus to Armor Class"',
  'Shield':
    'Pattern="([-+]\\d+).*\\s+shield\\b|\\bshield\\s+([-+]\\d+)" ' +
    'Effect=raiseOrSet ' +
    'Value="$1 || $2" ' +
    'Attribute=armorClassShieldEnhancementModifier ' +
    'Section=combat Note="%V shield enhancement bonus to Armor Class"',
  'Skill Points':
    'Pattern="([-+]\\d+)\\s+skill\\s+points?\\b|\\bskill\\s+points?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=skillPoints ' +
    'Section=skill Note="%V Skill Points"',
  'Speed':
    'Pattern="([-+]\\d+).*\\s+speed\\b|\\bspeed\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=speed ' +
    'Section=ability Note="%V Speed"',
  'Strength':
    'Pattern="([-+]\\d+)\\s+str(?:ength)?\\b|\\bstr(?:ength)?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=strength ' +
    'Section=ability Note="%V Strength"',
  'Will':
    'Pattern="([-+]\\d+)\\s+will\\s+save\\b|\\bwill\\s+save\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=save.Will ' +
    'Section=save Note="%V Will"',
  'Wisdom':
    'Pattern="([-+]\\d+)\\s+wis(?:dom)?\\b|\\bwis(?:dom)?\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=wisdom ' +
    'Section=ability Note="%V Wisdom"',
  'Wizard Feat Count':
    'Pattern="([-+]\\d+)\\s+wizard\\s+feat\\b|\\bwizard\\s+feat\\s+([-+]\\d+)" ' +
    'Effect=add ' +
    'Value="$1 || $2" ' +
    'Attribute=featCount.Wizard ' +
    'Section=feature Note="%V Wizard Feat"'
};
SRD35.LANGUAGES = {
  'Abyssal':'',
  'Aquan':'',
  'Auran':'',
  'Celestial':'',
  'Common':'',
  'Draconic':'',
  'Druidic':'',
  'Dwarven':'',
  'Elven':'',
  'Giant':'',
  'Gnoll':'',
  'Gnome':'',
  'Goblin':'',
  'Halfling':'',
  'Ignan':'',
  'Infernal':'',
  'Orc':'',
  'Sylvan':'',
  'Terran':'',
  'Undercommon':''
};
SRD35.RACES = {
  'Dwarf':
    'Size=Medium ' +
    'Speed=20 ' +
    'Features=' +
      '"Dwarf Ability Adjustment",' +
      '"Weapon Familiarity (Dwarven Urgrosh; Dwarven Waraxe)",' +
      '"Darkvision","Dodge Giants","Dwarf Crafts","Dwarf Enmity",' +
      '"Resist Poison","Resist Spells","Stability","Steady","Stonecunning" ' +
    'Languages=Common,Dwarven',
  'Elf':
    'Size=Medium ' +
    'Speed=30 ' +
    'Features=' +
      '"Elf Ability Adjustment",' +
      '"Weapon Proficiency (Composite Longbow; Composite Shortbow; Longsword; Rapier; Longbow; Shortbow)",' +
      '"Elf Resistances","Keen Senses (Elf)","Low-Light Vision" ' +
    'Languages=Common,Elven',
  'Gnome':
    'Size=Small ' +
    'Speed=20 ' +
    'Features=' +
      '"Gnome Ability Adjustment",' +
      '"Weapon Familiarity (Gnome Hooked Hammer)",' +
      '"Dodge Giants","Gnome Enmity","Gnome Magic","Keen Ears",' +
      '"Low-Light Vision","Natural Illusionist","Resist Illusion",' +
      '"Sensitive Nose" ' +
    'Languages=Common,Gnome',
  'Half-Elf':
    'Size=Medium ' +
    'Speed=30 ' +
    'Features=' +
      '"Elf Resistances","Elven Blood","Keen Senses (Half-Elf)",' +
      '"Low-Light Vision","Sociable" ' +
    'Languages=Common,Elven',
  'Half-Orc':
    'Size=Medium ' +
    'Speed=30 ' +
    'Features=' +
       '"Half-Orc Ability Adjustment",' +
       '"Darkvision","Orc Blood" ' +
    'Languages=Common,Orc',
  'Halfling':
    'Size=Small ' +
    'Speed=20 ' +
    'Features=' +
      '"Halfling Ability Adjustment",' +
      '"Accurate","Fortunate","Keen Ears","Resist Fear","Surefooted" ' +
    'Languages=Common,Halfling',
  'Human':
    'Size=Medium ' +
    'Speed=30 ' +
    'Features=' +
      '"Bonus Feat (Human)","Skill Bonus (Human)" ' +
    'Languages=Common,any'
};
SRD35.SCHOOLS = {
  'Abjuration':'',
  'Conjuration':'',
  'Divination':'',
  'Enchantment':'',
  'Evocation':'',
  'Illusion':'',
  'Necromancy':'',
  'Transmutation':''
};
SRD35.SHIELDS = {
  'Buckler':'AC=1 Weight=Light Dex=10 Skill=-1 Spell=5',
  'Heavy Steel':'AC=2 Weight=Heavy Dex=10 Skill=-2 Spell=15',
  'Heavy Wooden':'AC=2 Weight=Heavy Dex=10 Skill=-2 Spell=15',
  'Light Steel':'AC=1 Weight=Light Dex=10 Skill=-1 Spell=5',
  'Light Wooden':'AC=1 Weight=Light Dex=10 Skill=-1 Spell=5',
  'None':'AC=0 Weight=None Dex=10 Skill=0 Spell=0',
  'Tower':'AC=4 Weight=Tower Dex=2 Skill=-10 Spell=50'
};
SRD35.SKILLS = {
  'Appraise':'Ability=Intelligence Untrained=true Class=Bard,Rogue',
  'Balance':'Ability=Dexterity Untrained=true Class=Bard,Monk,Rogue',
  'Bluff':
    'Ability=Charisma Untrained=true Class=Bard,Rogue,Sorcerer ' +
    'Synergy=Diplomacy,"Disguise (acting)",Intimidate,"Sleight Of Hand"',
  'Climb':
    'Ability=Strength Untrained=true ' +
    'Class=Barbarian,Bard,Fighter,Monk,Ranger,Rogue',
  'Concentration':
    'Ability=Constitution Untrained=true ' +
    'Class=Bard,Cleric,Druid,Monk,Paladin,Ranger,Sorcerer,Wizard',
  'Craft (Alchemy)':
    'Ability=Intelligence Untrained=true ' +
    'Class=Barbarian,Bard,Cleric,Druid,Fighter,Monk,Paladin,Ranger,Rogue,Sorcerer,Wizard ' +
    'Synergy="Appraise (related)"',
  'Craft (Armor)':
    'Ability=Intelligence Untrained=true ' +
    'Class=Barbarian,Bard,Cleric,Druid,Fighter,Monk,Paladin,Ranger,Rogue,Sorcerer,Wizard ' +
    'Synergy="Appraise (related)"',
  'Craft (Bows)':
    'Ability=Intelligence Untrained=true ' +
    'Class=Barbarian,Bard,Cleric,Druid,Fighter,Monk,Paladin,Ranger,Rogue,Sorcerer,Wizard ' +
    'Synergy="Appraise (related)"',
  'Craft (Traps)':
    'Ability=Intelligence Untrained=true ' +
    'Class=Barbarian,Bard,Cleric,Druid,Fighter,Monk,Paladin,Ranger,Rogue,Sorcerer,Wizard ' +
    'Synergy="Appraise (related)"',
  'Craft (Weapons)':
    'Ability=Intelligence Untrained=true ' +
    'Class=Barbarian,Bard,Cleric,Druid,Fighter,Monk,Paladin,Ranger,Rogue,Sorcerer,Wizard ' +
    'Synergy="Appraise (related)"',
  'Decipher Script':
    'Ability=Intelligence Untrained=false Class=Bard,Rogue,Wizard ' +
    'Synergy="Use Magic Device (scrolls)"',
  'Diplomacy':
    'Ability=Charisma Untrained=true ' +
    'Class=Bard,Cleric,Druid,Monk,Paladin,Rogue',
  'Disable Device':'Ability=Intelligence Untrained=false Class=Rogue',
  'Disguise':'Ability=Charisma Untrained=true Class=Bard,Rogue',
  'Escape Artist':
    'Ability=Dexterity Untrained=true Class=Bard,Monk,Rogue ' +
    'Synergy="Use Rope (bindings)"',
  'Forgery':'Ability=Intelligence Untrained=true Class=Rogue',
  'Gather Information':'Ability=Charisma Untrained=true Class=Bard,Rogue',
  'Handle Animal':
    'Ability=Charisma Untrained=false ' +
    'Class=Barbarian,Druid,Fighter,Paladin,Ranger '+
    'Synergy="Diplomacy (animals)",Ride',
  'Heal':'Ability=Wisdom Untrained=true Class=Cleric,Druid,Paladin,Ranger',
  'Hide':'Ability=Dexterity Untrained=true Class=Bard,Monk,Ranger,Rogue',
  'Intimidate':'Ability=Charisma Untrained=true Class=Barbarian,Fighter,Rogue',
  'Jump':
    'Ability=Strength Untrained=true ' +
    'Class=Barbarian,Bard,Fighter,Monk,Ranger,Rogue Synergy=Tumble',
  'Knowledge (Arcana)':
    'Ability=Intelligence Untrained=false ' +
    'Class=Bard,Cleric,Monk,Sorcerer,Wizard Synergy=Spellcraft',
  'Knowledge (Dungeoneering)':
    'Ability=Intelligence Untrained=false Class=Bard,Ranger,Wizard ' +
    'Synergy="Survival (underground)"',
  'Knowledge (Engineering)':
    'Ability=Intelligence Untrained=false Class=Bard,Wizard ' +
    'Synergy="Search (secret doors)"',
  'Knowledge (Geography)':
    'Ability=Intelligence Untrained=false ' +
    'Class=Bard,Ranger,Wizard Synergy="Survival (lost and hazards)"',
  'Knowledge (History)':
    'Ability=Intelligence Untrained=false Class=Bard,Cleric,Wizard ' +
    'Synergy="Bardic knowledge"',
  'Knowledge (Local)':
    'Ability=Intelligence Untrained=false Class=Bard,Rogue,Wizard ' +
    'Synergy="Gather Information"',
  'Knowledge (Nature)':
    'Ability=Intelligence Untrained=false Class=Bard,Druid,Ranger,Wizard ' +
    'Synergy="Survival (outdoors)"',
  'Knowledge (Nobility)':
    'Ability=Intelligence Untrained=false Class=Bard,Paladin,Wizard ' +
    'Synergy=Diplomacy',
  'Knowledge (Planes)':
    'Ability=Intelligence Untrained=false Class=Bard,Cleric,Wizard ' +
    'Synergy="Survival (other planes)"',
  'Knowledge (Religion)':
    'Ability=Intelligence Untrained=false ' +
    'Class=Bard,Cleric,Monk,Paladin,Wizard ' +
    'Synergy="Undead turning checks"',
  'Listen':
    'Ability=Wisdom Untrained=true ' +
    'Class=Barbarian,Bard,Druid,Monk,Ranger,Rogue',
  'Move Silently':
    'Ability=Dexterity Untrained=true Class=Bard,Monk,Ranger,Rogue',
  'Open Lock':'Ability=Dexterity Untrained=false Class=Rogue',
  'Perform (Act)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Comedy)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Dance)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Keyboard)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Oratory)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Percussion)':
    'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Sing)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (String)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Perform (Wind)':'Ability=Charisma Untrained=true Class=Bard,Monk,Rogue',
  'Profession (Tanner)':
    'Ability=Wisdom Untrained=false ' +
    'Class=Bard,Cleric,Druid,Monk,Paladin,Ranger,Rogue,Sorcerer,Wizard',
  'Ride':
    'Ability=Dexterity Untrained=true ' +
    'Class=Barbarian,Druid,Fighter,Paladin,Ranger',
  'Search':
    'Ability=Intelligence Untrained=true ' +
    'Class=Ranger,Rogue Synergy="Survival (tracking)"',
  'Sense Motive':
    'Ability=Wisdom Untrained=true ' +
    'Class=Bard,Monk,Paladin,Rogue Synergy=Diplomacy',
  'Sleight Of Hand':'Ability=Dexterity Untrained=false Class=Bard,Rogue',
  'Speak Language':'Untrained=false Class=Bard',
  'Spellcraft':
    'Ability=Intelligence Untrained=false ' +
    'Class=Bard,Cleric,Druid,Sorcerer,Wizard '+
    'Synergy="Use Magic Device (scroll)"',
  'Spot':'Ability=Wisdom Untrained=true Class=Druid,Monk,Ranger,Rogue',
  'Survival':
    'Ability=Wisdom Untrained=true ' +
    'Class=Barbarian,Druid,Ranger Synergy="Knowledge (Nature)"',
  'Swim':
    'Ability=Strength Untrained=true ' +
    'Class=Barbarian,Bard,Druid,Fighter,Monk,Ranger,Rogue',
  'Tumble':
    'Ability=Dexterity Untrained=false ' +
    'Class=Bard,Monk,Rogue Synergy=Balance,Jump',
  'Use Magic Device':
    'Ability=Charisma Untrained=false Class=Bard,Rogue ' +
    'Synergy="Spellcraft (scroll)"',
  'Use Rope':
    'Ability=Dexterity Untrained=true Class=Ranger,Rogue ' +
    'Synergy="Climb (rope)","Escape Artist (rope)"'
};
SRD35.SPELLS = {

  'Acid Arrow':
    'School="Conjuration (Creation) [Acid]" ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Ranged touch attack inflicts 2d4 HP acid per rd for %{lvl//3+1} rd"',
  'Acid Fog':
    'School="Conjuration (Creation) [Acid]" ' +
    'Level=S6,W6,Water7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 20\' radius, 20\' high cylinder of fog that obscures vision, giving a 20% miss chance on attacks within 5\' and a 50% miss chance on more distant attacks, slows movement to 5\', and inflicts -2 attacks, -2 damage, and 2d6 HP acid per rd for %{lvl} rd"',
  'Acid Splash':
    'School="Conjuration (Creation) [Acid]" ' +
    'Level=S0,W0 ' +
    'Description="R%{25+lvl//2*5}\' Ranged touch attack inflicts 1d3 HP acid"',
  'Aid':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Adept2,C2,Good2,Luck2 ' +
    'Description=' +
      '"Gives the touched living creature +1 attacks, +1 saves vs. fear, and 1d8+%{lvl<?10} temporary hit points for %{lvl} min" ' +
    'Liquid=Potion',
  'Air Walk':
    'School="Transmutation [Air]" ' +
    'Level=Air4,C4,D4 ' +
    'Description=' +
      '"Allows touched to walk on air for %{lvl*10} min, then float downward 60\' per rd for 1d6 rd; winds of over 20 MPH push the target 5\' per 5 MPH; training a mount to <i>Air Walk</i> requires a week of work and a DC 25 Handle Animal check"',
  'Alarm':
    'School=Abjuration ' +
    'Level=B1,R1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Protects a 20\' radius for %{lvl*2} hr, causing entry by a Tiny or larger creature to trigger (password negates) a choice of an audible alarm that can be heard within 60\' or a mental alarm heard within 1 mile only by self"',
  'Align Weapon':
    'School=Transmutation ' + // NOTE: one of [Chaotic,Evil,Good,Lawful]
    'Level=C2 ' +
    'Description=' +
      '"Gives the touched weapon or collection of up to 50 projectiles a choice of chaotic, evil, good, or lawful alignment (save Will negates) for %{lvl} min"',
  'Alter Self':
    'School=Transmutation ' +
    'Level=Assassin2,B2,S2,W2 ' +
    'Description=' +
      '"Transforms self into a choice of creature within 1 size category that has up to %{lvl<?5} HD for %{lvl*10} min; possessions can remain or meld into the form"',
  'Analyze Dweomer':
    'School=Divination ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Reveals spells affecting 1 target creature or object each rd and any magical functions of the object (save Will for creatures and attended objects negates) for %{lvl} rd"',
  'Animal Growth':
    'School=Transmutation ' +
    'Level=D5,R4,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes %{lvl//2} target animals in a 15\' radius to double in size (save Fortitude negates), gaining 8x weight, +8 Strength, +4 Constitution, -2 Dexterity, +2 natural armor, a -1 size penalty to Armor Class and attacks, DR 10/magic, and +4 saves, for %{lvl} min"',
  'Animal Messenger':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2,D2,R1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes a tiny wild animal target to travel to a specified place for %{lvl} day%{lvl>1?\'s\':\'\'}"',
  'Animal Shapes':
    'School=Transmutation ' +
    'Level=Animal7,D8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Transforms %{lvl} willing targets in a 15\' radius into a chosen animal with up to %{lvl} HD for %{lvl} hr"',
  'Animal Trance':
    'School="Enchantment (Compulsion) [Mind-Affecting,Sonic]" ' +
    'Level=Adept2,B2,D2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes 2d6 HD of animals and magical beasts with Intelligence 1 or 2 to sit unmoving (save Will for trained, dire, or magical animals negates) for concentration"',
  'Animate Dead':
    'School="Necromancy [Evil]" ' +
    'Level=Adept3,C3,Death3,S4,W4 ' +
    'Description=' +
      '"Transforms touched corpses into up to %{lvl*2} HD of obedient skeletons and zombies; no more than 4 HD of undead created by multiple castings can be controlled"',
  'Animate Objects':
    'School=Transmutation ' +
    'Level=B6,C6,Chaos6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes %{lvl} Small target objects to attack foes for %{lvl} rd; larger objects reduce the number affected by half for each size category"',
  'Animate Plants':
    'School=Transmutation ' +
    'Level=D7,Plant7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes all plants within range to entangle for %{lvl} hr, or %{lvl//3} Large plant %{lvl>5?\'targets to attack\':\'target to attack\'} foes for %{lvl} rd; larger plants reduce the number affected by half for each size category"',
  'Animate Rope':
    'School=Transmutation ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes a %{lvl*5+50}\' rope to obey orders for %{lvl} rd; it can entangle a target within 1\' of it with a successful ranged touch attack (save Reflex negates); a DC 20 Escape Artist escapes from entanglement, and a DC 23 Strength breaks the rope"',
  'Antilife Shell':
    'School=Abjuration ' +
    'Level=Animal6,C6,D6 ' +
    'Description=' +
      '"10\' radius bars the entrance of living creatures for %{lvl*10} min; does not affect constructs, elementals, outsiders, and undead"',
  'Antimagic Field':
    'School=Abjuration ' +
    'Level=C8,Magic6,Protection6,S6,W6 ' +
    'Description=' +
      '"10\' radius suppresses magic and summoned and incorporeal undead creatures for %{lvl*10} min"',
  'Antipathy':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=D9,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes a target object or a %{lvl*10} cubic foot area to repel a specified intelligent creature kind or alignment (save Will inflicts -4 Dexterity) for %{lvl*2} hr"',
  'Antiplant Shell':
    'School=Abjuration ' +
    'Level=D4 ' +
    'Description=' +
      '"10\' radius bars plant creatures and animated plants for %{lvl*10} min"',
  'Arcane Eye':
    'School="Divination (Scrying)" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"Allows self to see through an invisible remote sensor that can be moved 30\' per rd for %{lvl} min"',
  'Arcane Lock':
    'School=Abjuration ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"Increases by 10 the DC for others to open a touched door, portal, or chest"',
  'Arcane Mark':
    // 'School=Universal ' +
    'Level=S0,W0 ' +
    'Description=' +
      '"Inscribes a choice of a visible or invisible personal rune on touched, lasting a month on a creature or permanently on an object"',
  'Arcane Sight':
    'School=Divination ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R120\' Reveals the presence of magical auras and spell abilities for %{lvl} min; a successful DC 15 + spell level Spellcraft check reveals their schools"',
  'Greater Arcane Sight':
    'School=Divination ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R120\' Reveals the presence of magical auras and spell abilities, as well as which spells are affecting creatures and objects, for %{lvl} min"',
  'Astral Projection':
    'School=Necromancy ' +
    'Level=C9,Travel9,S9,W9 ' +
    'Description=' +
      '"Projects self and %{lvl//2} willing creatures to the Astral Plane; physical bodies are left behind in a state of suspended animation"',
  'Atonement':
    'School=Abjuration ' +
    'Level=C5,D5 ' +
    'Description="Restores alignment and holy powers to the touched living creature"',
  'Augury':
    'School=Divination ' +
    'Level=C2 ' +
    'Description=' +
      '"Gives a %{(lvl+70)<?90}% chance of learning the weal or woe outcome of a proposed action up to 30 min in the future"',
  'Awaken':
    'School=Transmutation ' +
    'Level=D5 ' +
    'Description=' +
      '"Successful DC 10 + target HD Will save gives a touched animal or tree human sentience and makes it friendly (save Will negates); awakened animals have 3d6 Intelligence, +1d3 Charisma, and +2 HD, and awakened trees have 3d6 Intelligence, Wisdom, and Charisma"',

  'Baleful Polymorph':
    'School=Transmutation ' +
    'Level=Adept5,D5,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Transforms the target into a chosen 1 HD creature (save Fortitude negates; a successful Will save 24 hr after an initial failed save allows retaining HD and memories)"',
  'Bane':
    'School="Enchantment (Compulsion) [Fear,Mind-Affecting]" ' +
    'Level=C1 ' +
    'Description=' +
      '"Inflicts -1 attacks and fear saves on foes within 50\' (save Will negates) for %{lvl} min"',
  'Banishment':
    'School=Abjuration ' +
    'Level=C6,S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Banishes %{lvl*2} HD of extraplanar creatures in a 15\' radius to their home planes (save Will negates; presenting an object that a target hates raises the difficulty by 2 and gives +1 vs. spell resistance)"',
  'Barkskin':
    'School=Transmutation ' +
    'Level=D2,Plant2,R2 ' +
    'Description=' +
      '"Gives the touched living creature a +%{(lvl+3)//3<?5} natural armor enhancement bonus to Armor Class for %{lvl*10} min" ' +
    'Liquid=Potion',
  "Bear's Endurance":
    'School=Transmutation ' +
    'Level=Adept2,C2,D2,R2,S2,W2 ' +
    'Description="Gives touched +4 Constitution (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  "Mass Bear's Endurance":
    'School=Transmutation ' +
    'Level=C6,D6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain +4 Constitution (save Will negates) for %{lvl} min"',
  'Bestow Curse':
    'School=Necromancy ' +
    'Level=Adept3,C3,S4,W4 ' +
    'Description=' +
      '"Touched permanently suffers a choice of -6 to an ability, -4 attacks, saves, and checks, or a 50% chance of losing its action each rd (save Will negates)"',
  'Binding':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Magically imprisons the living target (save Will negates for targets with %{lvl//2}%{lvl/2-lvl//2==1?\' 1/2\':\'\'} HD or more; assistance from up to 6 other casters raises the threshold by 1/2 HD per assistant, or by 1/6 the assistant\'s level if they cast an appropriate <i>Dominate</i> spell) with a choice of chains imbued with <i>Antipathy</i> for %{lvl} years, sleep for %{lvl} years (-1 save DC), chains and sleep for %{lvl} months (-2 save DC), permanent confinement (-3 save DC), permanent gaseous form in a container (-4 save DC), or permanent reduction in size to 1\\" or less within a container (-4 save DC); the spell can also include triggering conditions that end it, increasing the save DC by 2"',
  'Black Tentacles':
    'School="Conjuration (Creation)" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes tentacles to erupt from the ground in a 20\' radius and restrain creatures (grapple +%{lvl+8}, Strength 19) for %{lvl} rd; additional successful grapples on a held creature each rd inflict 1d6+4 HP bludgeoning"',
  'Blade Barrier':
    'School="Evocation [Force]" ' +
    'Level=C6,Good6,War6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*20}\'x20\' blade wall or a %{lvl//2*5//1}\' radius, 20\' high ring that provides cover and inflicts %{lvl<?15}d6 HP initially (save Reflex negates) and each rd (save Reflex half) for %{lvl} min"',
  'Blasphemy':
    'School="Evocation [Evil,Sonic]" ' +
    'Level=C7,Evil7 ' +
    'Description=' +
      '"Inflicts on nonevil creatures within 40\' a set of effects: banishment for 24 hr on extraplanar creatures (save Will -4 negates); killed or destroyed on creatures with up to %{lvl-10} HD; paralyzed for 1d10 min on creatures with up to %{lvl-5} HD; -2d6 Strength for 2d4 rd on creatures with up to %{lvl-1} HD; dazed for 1 rd on creatures with up to %{lvl} HD"',
  'Bless':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Adept1,C1,P1 ' +
    'Description=' +
      '"Gives allies within 50\' +1 attacks and fear saves for %{lvl} min"',
  'Bless Water':
    'School="Transmutation [Good]" ' +
    'Level=C1,P1 ' +
    'Description=' +
      '"Changes touched 1 pint of water into holy water (save Will negates)"',
  'Bless Weapon':
    'School=Transmutation ' +
    'Level=P1 ' +
    'Description=' +
      '"Makes the touched weapon good-aligned and magic, and causes critical threats when using it vs. evil foes to be automatically confirmed, for %{lvl} min" ' +
    'Liquid=Oil',
  'Blight':
    'School=Necromancy ' +
    'Level=D4,S5,W5 ' +
    'Description=' +
      '"Kills a touched plant or inflicts %{lvl<?15}d6 HP on a touched plant creature (save Fortitude half)"',
  'Blindness/Deafness':
    'School=Necromancy ' +
    'Level=B2,C3,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Inflicts on a living target a choice of permanent blindness or deafness (save Fortitude negates)"',
  'Blink':
    'School=Transmutation ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Makes self ethereal randomly for %{lvl} rd, allowing passage through solid objects (50% chance per 5\' of being pushed out, taking 1d6 HP damage per 5\' traveled), reducing damage from falling and area attacks by half, inflicting a 50% miss chance on foe attacks and targeted spells (reduced to 20% if an attacker can strike ethereal or see invisible creatures), inflicting a 20% chance of misfire on self spells, and giving self attacks +2 to hit and a 20% miss chance"',
  'Blur':
    'School="Illusion (Glamer)" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"Gives touched concealment (save Will negates), inflicting a 20% miss chance on foe attacks, for %{lvl} min" ' +
    'Liquid=Potion',
  'Break Enchantment':
    'School=Abjuration ' +
    'Level=Adept5,B4,C5,Luck5,P4,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows a successful caster level check (+15 maximum) vs. a DC of 11 + the effect\'s caster level, or DC 25 for cursed items, to free %{lvl} targets in a 15\' radius from enchantments, transmutations, and curses"',
  "Bull's Strength":
    'School=Transmutation ' +
    'Level=Adept2,Blackguard2,C2,D2,P2,Strength2,S2,W2 ' +
    'Description=' +
      '"Gives touched +4 Strength (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  "Mass Bull's Strength":
    'School=Transmutation ' +
    'Level=C6,D6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain +4 Strength (save Will negates) for %{lvl} min"',
  'Burning Hands':
    'School="Evocation [Fire]" ' +
    'Level=Adept1,Fire1,S1,W1 ' +
    'Description="15\' cone inflicts %{lvl<?5}d4 HP fire (save Reflex half)"',

  'Call Lightning':
    'School="Evocation [Electricity]" ' +
    'Level=D3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 1 bolt per rd inflicts 3d6 HP electricity, or 3d10 HP during a storm, (save Reflex half) for %{lvl<?10} bolts within %{lvl} min"',
  'Call Lightning Storm':
    'School="Evocation [Electricity]" ' +
    'Level=D5 ' +
    'Description=' +
      '"R%{400+lvl*40}\' 1 bolt per rd inflicts 5d6 HP electricity, or 5d10 HP during a storm, (save Reflex half) for %{lvl<?15} bolts within %{lvl} min"',
  'Calm Animals':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Animal1,D1,R1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Makes 2d4+%{lvl} HD of animals of the same kind in a 15\' radius docile (save Will negates) for %{lvl} min"',
  'Calm Emotions':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2,C2,Law2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Pacifies creatures in a 20\' radius (save Will negates), negating rage and morale bonuses, for concentration up to %{lvl} rd or until any target is attacked"',
  "Cat's Grace":
    'School=Transmutation ' +
    'Level=Adept2,Assassin2,B2,D2,R2,S2,W2 ' +
    'Description=' +
      '"Gives touched +4 Dexterity (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  "Mass Cat's Grace":
    'School=Transmutation ' +
    'Level=B6,D6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain +4 Dexterity (save Will negates) for %{lvl} min"',
  'Cause Fear':
    'School="Necromancy [Fear,Mind-Affecting]" ' +
    'Level=Adept1,B1,Blackguard1,C1,Death1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes a living target with up to 5 HD to become frightened and flee for 1d4 rd (save Will inflicts shaken for 1 rd)"',
  'Chain Lightning':
    'School="Evocation [Electricity]" ' +
    'Level=Air6,S6,W6 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Bolt inflicts %{lvl<?20}d6 HP electricity to the primary target and half as much to %{lvl<?20} secondary targets within 30\' of the primary (save Reflex half)"',
  'Changestaff':
    'School=Transmutation ' +
    'Level=D7 ' +
    'Description=' +
      '"Transforms a touched staff into an obedient 24\'-tall creature that fights like a treant and obeys commands for %{lvl} hr"',
  'Chaos Hammer':
    'School="Evocation [Chaotic]" ' +
    'Level=Chaos4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Lawful creatures in a 20\' radius suffer %{lvl//2<?5}d8 HP, or %{lvl<?10}d6 HP if they are outsiders, and are slowed (inflicts -2 Armor Class, attacks, damage, and Reflex saves) for 1d6 rd (save Will half HP only); neutral creatures suffer half HP only (save Will half)"',
  'Charm Animal':
    'School="Enchantment (Charm) [Mind-Affecting]" ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target animal to treat self as a trusted friend (save Will negates; +5 if being threatened) for %{lvl} hr"',
  'Charm Monster':
    'School="Enchantment (Charm) [Mind-Affecting]" ' +
    'Level=B3,S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the living target to treat self as a trusted friend (save Will negates; +5 if being threatened) for %{lvl} days"',
  'Mass Charm Monster':
    'School="Enchantment (Charm) [Mind-Affecting]" ' +
    'Level=B6,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl*2} HD of target creatures in a 15\' radius, or 1 target creature with any number of HD, to treat self as a trusted friend (save Will negates; +5 if being threatened) for %{lvl} days"',
  'Charm Person':
    'School="Enchantment (Charm) [Mind-Affecting]" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target humanoid to treat self as a trusted friend (save Will negates; +5 if being threatened) for %{lvl} hr"',
  'Chill Metal':
    'School="Transmutation [Cold]" ' +
    'Level=D2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes metal equipment on %{lvl>3?lvl//2+\\" targets in a 15\' radius\\":\'the target\'}, or %{lvl*25} lb of metal in a 15\' radius, to inflict 0, 1d4, 2d4, 2d4, 2d4, 1d4, and 0 HP cold over 7 rd (save Will negates); a target not in contact with metal instead suffers 1 or 2 HP cold in the second through sixth rd"',
  'Chill Touch':
    'School=Necromancy ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"%{lvl} touched living suffer 1d6 HP negative energy and 1 point of Strength damage (save Fortitude HP only), or touched undead flee for 1d4+%{lvl} rd (save Will negates)"',
  'Circle Of Death':
    'School="Necromancy [Death]" ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 40\' radius kills %{lvl<?20}d4 HD of creatures with up to 8 HD (save Fortitude negates), working upward from those with the fewest HD"',
  'Clairaudience/Clairvoyance':
    'School="Divination (Scrying)" ' +
    'Level=Assassin4,B3,Knowledge3,S3,W3 ' +
    'Description=' +
      '"%{400+lvl*40}\' Gives self a choice of remote sight or hearing of a known location for %{lvl} min"',
  // N.B. Clenched Fist, Crushing Hand, Mage's Sword, and Telekinesis have
  // descriptions that incorporate the ability modifier related to the spell
  // group. Although we don't have a direct way to select the appropriate
  // modifier, we can select between possibilities by examining the name of the
  // associated caster level that spellRules plugs into occurrences of lvl in
  // the description, e.g., casterLevel.S for sorcerer => charismaModifier.
  'Clenched Fist':
    'School="Evocation [Force]" ' +
    'Level=Strength8,S8,W8 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\' hand (Armor Class 20, %{hitPoints} hit points) that gives +4 Armor Class vs. a target, slows creatures weighing up to 2,000 lbs who push past it to half Speed, can perform a +15 Bull Rush, can make a +%{lvl+10+(\'lvl\'=~\'casterLevels.W\'?intelligenceModifier:\'lvl\'=~\'casterLevels.S\'?charismaModifier:wisdomModifier)} melee attack that inflicts 1d8+11 HP and stunned for 1 rd (save Fortitude HP only), and can be redirected between targets as a move action, for %{lvl} rd"',
  'Cloak Of Chaos':
    'School="Abjuration [Chaotic]" ' +
    'Level=C8,Chaos8 ' +
    'Description=' +
      '"%{lvl} creatures within 20\' inflict confusion on successful lawful attackers (save Will negates) for 1 rd and gain a +4 deflection bonus to Armor Class, +4 saves, SR 25 vs. lawful spells and casters, and suppression of possession and mental control, for %{lvl} rd"',
  'Clone':
    'School=Necromancy ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"Grows a duplicate from a piece of a creature that its soul can enter if the original has died or dies later, at which point the creature regains 1 hit point per HD, irreversibly loses a level (level 1 targets instead irreversibly lose 2 Constitution), and has a 50% chance of losing each prepared spell or unused spell slot"',
  'Cloudkill':
    'School="Conjuration (Creation)" ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 20\' radius, 20\' high fog cylinder that moves away 10\' per rd, killing creatures within with up to 6 HD (save Fortitude for those with 4-6 HD inflicts 1d4 points of Constitution damage) and inflicting 1d4 points of Constitution damage on those with more HD (save Fortitude half) for %{lvl} min"',
  'Color Spray':
    'School="Illusion (Pattern) [Mind-Affecting]" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"15\' cone inflicts a sequence of effects (save Will negates): unconscious (living creatures only), blinded, and stunned for 2d4 rd on creatures with up to 2 HD; blinded and stunned for 1d4 rd on creatures with up to 4 HD; stunned for 1 rd"',
  'Command':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]" ' +
    'Level=Adept1,C1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the living target to obey a command to approach, drop, fall, flee, or halt (save Will negates) for 1 rd"',
  'Greater Command':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]" ' +
    'Level=C5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl} targets in a 15\' radius to obey a command to approach, drop, fall, flee, or halt (save Will negates; additional saves each rd end) for %{lvl} rd"',
  'Command Plants':
    'School=Transmutation ' +
    'Level=D4,Plant4,R3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl*2} HD of plant creatures in a 15\' radius to consider self as a friend (save Will negates) for %{lvl} days; they can be persuaded to obey commands to perform actions outside of their normal behavior with successful opposed Charisma checks"',
  'Command Undead':
    'School=Necromancy ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the undead target to consider self as a friend (save Will for intelligent undead negates) for %{lvl} days; an intelligent target can be persuaded to obey commands to perform actions outside of its normal behavior with successful opposed Charisma checks"',
  'Commune':
    'School=Divination ' +
    'Level=Adept5,C5 ' +
    'Description=' +
      '"Contacts agents of %{deity} who respond to %{lvl} yes/no questions asked within %{lvl} rd"',
  'Commune With Nature':
    'School=Divination ' +
    'Level=Animal5,D5,R4 ' +
    'Description=' +
      '"Reveals three nature facts about the surrounding %{lvl} miles outdoors or %{lvl*100}\' underground"',
  'Comprehend Languages':
    'School=Divination ' +
    'Level=Adept1,B1,C1,S1,W1 ' +
    'Description=' +
      '"Allows self to understand touched written text and words spoken in any language by touched creatures for %{lvl*10} min"',
  'Cone Of Cold':
    'School="Evocation [Cold]" ' +
    'Level=S5,W5,Water6 ' +
    'Description="60\' cone inflicts %{lvl<?15}d6 HP cold (save Reflex half)"',
  'Confusion':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B3,Trickery4,S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes creatures in a 15\' radius to randomly: 10% attack the caster; 10% act normally; 30% babble; 20% flee; 30% attack the nearest creature, (save Will negates) for %{lvl} rd"',
  'Lesser Confusion':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes the living target to randomly: 10% attack the caster; 10% act normally; 30% babble; 20% flee; 30% attack the nearest creature, (save Will negates) for 1 rd"',
  'Consecrate':
    'School="Evocation [Good]" ' +
    'Level=C2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 20\' radius gives +3 turn undead, inflicts on undead -1 attacks, damage, and saves, and prevents the creation and summoning of undead, for %{lvl*2} hr; a shrine to %{deity} in the area doubles the spell\'s effects, while a shrine to a different deity negates the effects but renders the shrine inert"',
  'Contact Other Plane':
    'School=Divination ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"Contacts an extraplanar entity to receive one-word answers to %{lvl//2} questions asked within 10 min; carries the risks of receiving lies and of suffering loss of Intelligence, Charisma, and arcane spellcasting for 1-5 weeks"',
  'Contagion':
    'School="Necromancy [Evil]" ' +
    'Level=Adept3,Blackguard3,C3,D3,Destruction3,S4,W4 ' +
    'Description=' +
      '"Infects the touched living creature with a random disease (save Fortitude negates)"',
  'Contingency':
    'School=Evocation ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"Sets the trigger for a spell of up to level %{lvl//3<?6} to take effect within %{lvl} days"',
  'Continual Flame':
    'School="Evocation [Light]" ' +
    'Level=Adept3,C3,S2,W2 ' +
    'Description=' +
      '"Causes the touched object to emit a permanent heatless torch flame"',
  'Control Plants':
    'School=Transmutation ' +
    'Level=D8,Plant8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl*2} HD of plant creatures in a 15\' radius to obey self (save Will negates) for %{lvl} min"',
  'Control Undead':
    'School=Necromancy ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl*2} HD of undead in a 15\' radius to obey self (save Will negates) for %{lvl} min"',
  'Control Water':
    'School="Transmutation [Water]" ' +
    'Level=C4,D4,S6,W6,Water4 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Raises or lowers a %{10*lvl}\'x%{10*lvl}\'x%{2*lvl}\' area of water by %{lvl*2}\', or slows an elemental water creature (save Will negates), for %{lvl*10} min"',
  'Control Weather':
    'School=Transmutation ' +
    'Level=Air7,C7,D7,S7,W7 ' +
    'Description="Modifies seasonal weather within a %{levels.Druid?3:2} mile radius for %{levels.Druid?8:4}d12 hr"',
  'Control Winds':
    'School="Transmutation [Air]"' +
    'Level=Air5,D5 ' +
    'Description=' +
      '"R%{lvl*40}\' Changes the wind direction and speed by %{lvl>5?lvl//3+\' levels\':\'1 level\'} in a %{lvl*40}\' radius, 40\' high cylinder for %{lvl*10} min (save Fortitude each rd negates wind effects on a creature for 1 rd)"',
  'Corrupt Weapon':
    'School=Transmutation ' +
    'Level=Blackguard1 ' +
    'Description=' +
      '"Makes the touched weapon evil-aligned and magic, and critical hits when using it vs. good foes are automatically confirmed, for %{lvl} min" ' +
    'Liquid=Oil',
  'Create Food And Water':
    'School="Conjuration (Creation)" ' +
    'Level=C3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates enough food and water to sustain %{lvl*3} humans or %{lvl} horses for 24 hr; the food remains edible for 24 hr"',
  'Create Greater Undead':
    'School="Necromancy [Evil]" ' +
    'Level=C8,Death8,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Cast at night, creates a%{lvl>=20?\' devourer,\':\'\'}%{lvl>18?\' spectre, wraith, or\':lvl>16?\' wraith or\':\'\'} shadow from physical remains"',
  'Create Undead':
    'School="Necromancy [Evil]" ' +
    'Level=C6,Death6,Evil6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Cast at night, creates a%{lvl>=18?\' mohrg,\':\'\'}%{lvl>15?\' mummy, ghast, or\':lvl>12?\' ghast or\':\'\'} ghoul from physical remains"',
  'Create Water':
    'School="Conjuration (Creation) [Water]" ' +
    'Level=Adept0,C0,D0,P1 ' +
    'Description="R%{25+lvl//2*5}\' Creates %{lvl*2} gallons of pure water"',
  'Creeping Doom':
    'School="Conjuration (Summoning)" ' +
    'Level=D7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons %{lvl//2} centipede swarms that inflict 2d6 HP plus 1d4 points of Dexterity damage from poison (save Fortitude HP only) for %{lvl} rd; swarms within 100\' can be moved 20\' each rd as a standard action"',
  'Crushing Despair':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B3,S4,W4 ' +
    'Description=' +
      '"30\' cone inflicts -2 attacks, damage, saves, and checks (save Will negates) for %{lvl} min"',
  // See N.B. note for Clenched Fist.
  'Crushing Hand':
    'School="Evocation [Force]" ' +
    'Level=Strength9,S9,W9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\' hand (Armor Class 20, %{hitPoints} hit points) that gives +4 Armor Class vs. a target, slows creatures weighing up to 2,000 lbs who push past it to half Speed, can perform a +18 Bull Rush and a +%{lvl+16+(\'lvl\'=~\'casterLevels.W\'?intelligenceModifier:\'lvl\'=~\'casterLevels.S\'?charismaModifier:wisdomModifier)} Grapple that inflicts 2d6+12 HP, and can be redirected between targets as a move action, for %{lvl} rd"',
  'Cure Critical Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=Adept4,B4,Blackguard4,C4,D5,Healing4 ' +
    'Description=' +
      '"Touched regains 4d8+%{lvl<?20} hit points (save Will negates); undead instead suffer the same amount (save Will half)"',
  'Mass Cure Critical Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=C8,D9,Healing8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius regain 4d8+%{lvl<?40} hit points (save Will negates); undead instead suffer the same amount (save Will half)"',
  'Cure Light Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=Adept1,B1,Blackguard1,C1,D1,Healing1,P1,R2 ' +
    'Description=' +
      '"Touched regains 1d8+%{lvl<?5} hit points (save Will negates); undead instead suffer the same amount (save Will half)" ' +
    'Liquid=Potion',
  'Mass Cure Light Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=B5,C5,D6,Healing5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius regain 1d8+%{lvl<?25} hit points (save Will negates); undead instead suffer the same amount (save Will half)"',
  'Cure Minor Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=Adept0,C0,D0 ' +
    'Description=' +
      '"Touched regains 1 hit point (save Will negates); undead instead suffer the same amount (save Will negates)"',
  'Cure Moderate Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=Adept2,B2,Blackguard2,C2,D3,Healing2,P3,R3 ' +
    'Description=' +
      '"Touched regains 2d8+%{lvl<?10} hit points (save Will negates); undead instead suffer the same amount (save Will half)" ' +
    'Liquid=Potion',
  'Mass Cure Moderate Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=B6,C6,D7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius regain 2d8+%{lvl<?30} hit points (save Will negates); undead instead suffer the same amount (save Will half)"',
  'Cure Serious Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=Adept3,B3,Blackguard3,C3,D4,Healing3,P4,R4 ' +
    'Description=' +
      '"Touched regains 3d8+%{lvl<?15} hit points (save Will negates); undead instead suffer the same amount (save Will half)" ' +
    'Liquid=Potion',
  'Mass Cure Serious Wounds':
    'School="Conjuration (Healing)" ' +
    'Level=C7,D8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius regain 3d8+%{lvl<?35} hit points (save Will negates); undead instead suffer the same amount (save Will half)"',
  'Curse Water':
    'School="Necromancy [Evil]"' +
    'Level=C1 ' +
    'Description=' +
      '"Changes touched 1 pint of water into unholy water (save Will negates)"',

  'Dancing Lights':
    'School="Evocation [Light]" ' +
    'Level=B0,S0,W0 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a humanoid-shaped light, 4 torch lights, or 4 glowing spheres in a 10\' radius that can be moved 100\' each rd for 1 min"',
  'Darkness':
    'School="Evocation [Darkness]" ' +
    'Level=Adept2,Assassin2,B2,Blackguard2,C2,S2,W2 ' +
    'Description=' +
      '"Touched object radiates shadows in a 20\' radius, giving creatures concealment, for %{lvl*10} min" ' +
    'Liquid=Oil',
  'Darkvision':
    'School=Transmutation ' +
    'Level=R3,S2,W2 ' +
    'Description=' +
      '"Gives touched 60\' black and white vision in total darkness (save Will negates) for %{lvl} hr" ' +
    'Liquid=Potion',
  'Daylight':
    'School="Evocation [Light]" ' +
    'Level=Adept3,B3,C3,D3,P3,S3,W3 ' +
    'Description=' +
      '"Touched object radiates bright light in a 60\' radius for %{lvl*10} min" ' +
    'Liquid=Oil',
  'Daze':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B0,S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Target humanoid with up to 4 HD loses its actions for 1 rd (save Will negates)"',
  'Daze Monster':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Living target with up to 6 HD loses its actions for 1 rd (save Will negates)"',
  'Death Knell':
    'School="Necromancy [Death,Evil]" ' +
    'Level=Blackguard2,C2,Death2 ' +
    'Description=' +
      '"Kills the touched living creature that has negative hit points (save Will negates), giving self 1d8 temporary hit points, +2 Strength, and +1 caster level for 10 min per target HD"',
  'Death Ward':
    'School=Necromancy ' +
    'Level=C4,D5,Death4,P4 ' +
    'Description=' +
      '"Gives the touched living creature immunity to death spells, death effects, energy drain, and negative energy effects (save Will negates) for %{lvl} min"',
  'Deathwatch':
    'School="Necromancy [Evil]" ' +
    'Level=C1 ' +
    'Description=' +
      '"30\' cone reveals whether creatures are dead, alive with up to 3 hit points, alive with more than 3 hit points, undead, or animated, for %{lvl*10} min"',
  'Deep Slumber':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Assassin3,B3,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Puts 10 HD of living creatures in a 10\' radius to sleep (save Will negates), moving upward from those with the lowest HD, for %{lvl} min; shaking or wounding wakens an affected creature, but noise does not"',
  'Deeper Darkness':
    'School="Evocation [Darkness]" ' +
    'Level=Adept3,Assassin3,Blackguard3,C3 ' +
    'Description=' +
      '"Touched object radiates shadows in a 60\' radius, giving creatures concealment, for %{lvl} days"',
  'Delay Poison':
    'School="Conjuration (Healing)" ' +
    'Level=Adept2,B2,C2,D2,P2,R1 ' +
    'Description=' +
      '"Gives touched immunity to poison (save Fortitude negates) for %{lvl} hr" ' +
    'Liquid=Potion',
  'Delayed Blast Fireball':
    'School="Evocation [Fire]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{400+lvl*40}\' 20\' radius inflicts %{lvl<?20}d6 HP fire (save Reflex half); can delay the effects up to 5 rd"',
  'Demand':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"Sends to a familiar target a 25-word message that contains a <i>Suggestion</i> (save Will negates); the target can send a 25-word reply"',
  'Desecrate':
    'School="Evocation [Evil]" ' +
    'Level=C2,Evil2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 20\' radius inflicts -3 turn undead, gives undead +1 attacks, damage, and saves for %{lvl*2} hr, gives undead created or summoned within the area +1 hit point per HD, and doubles the number of undead created by <i>Animate Dead</i>; a shrine to %{deity} in the area doubles the spell\'s effects other than the change to <i>Animate Dead</i>, while a shrine to a different deity negates the effects but renders the shrine inert"',
  'Destruction':
    'School="Necromancy [Death]" ' +
    'Level=C7,Death7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Slays the target and consumes its remains (save Fortitude inflicts 10d6 HP)"',
  'Detect Animals Or Plants':
    'School=Divination ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"%{400+lvl*40}\' cone reveals the presence and condition of a chosen kind of animal or plant for concentration up to %{lvl*10} min; can change the chosen kind each rd"',
  'Detect Chaos':
    'School=Divination ' +
    'Level=Adept1,C1 ' +
    'Description=' +
      '"60\' cone reveals the presence and power of chaotic auras for concentration up to %{lvl*10} min"',
  'Detect Evil':
    'School=Divination ' +
    'Level=Adept1,C1 ' +
    'Description=' +
      '"60\' cone reveals the presence and power of evil auras for concentration up to %{lvl*10} min"',
  'Detect Good':
    'School=Divination ' +
    'Level=Adept1,Blackguard1,C1 ' +
    'Description=' +
      '"60\' cone reveals the presence and power of good auras for concentration up to %{lvl*10} min"',
  'Detect Law':
    'School=Divination ' +
    'Level=Adept1,C1 ' +
    'Description=' +
      '"60\' cone reveals the presence and power of lawful auras for concentration up to %{lvl*10} min"',
  'Detect Magic':
    'School=Divination ' +
    'Level=Adept0,B0,C0,D0,S0,W0 ' +
    'Description=' +
      '"60\' cone reveals the presence and power of magical auras and allows making Spellcraft checks to determine their schools for concentration up to %{lvl} min"',
  'Detect Poison':
    'School=Divination ' +
    'Level=Assassin1,C0,D0,P1,R1,S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Reveals the presence of poison in the target; a successful DC 20 Wisdom or Craft (Alchemy) check reveals the type"',
  'Detect Scrying':
    'School=Divination ' +
    'Level=B4,S4,W4 ' +
    'Description=' +
      '"R40\' Reveals scrying attempts for 24 hr; shows the source of scrying from within 40\' or with a successful opposed caster level check"',
  'Detect Secret Doors':
    'School=Divination ' +
    'Level=B1,Knowledge1,S1,W1 ' +
    'Description=' +
      '"60\' cone reveals secret doors and their mechanisms for concentration up to %{lvl} min"',
  'Detect Snares And Pits':
    'School=Divination ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"60\' cone reveals simple traps and their triggers for concentration up to %{lvl*10} min"',
  'Detect Thoughts':
    'School="Divination [Mind-Affecting]" ' +
    'Level=B2,Knowledge2,S2,W2 ' +
    'Description=' +
      '"60\' cone reveals the presence of minds and their surface thoughts (save Will presence only) for concentration up to %{lvl} min"',
  'Detect Undead':
    'School=Divination ' +
    'Level=C1,P1,S1,W1 ' +
    'Description=' +
      '"60\' cone reveals undead and their strengths for concentration up to %{lvl} min"',
  'Dictum':
    'School="Evocation [Lawful,Sonic]" ' +
    'Level=C7,Law7 ' +
    'Description=' +
      '"Inflicts on nonlawful creatures within 40\' a set of effects: banishment for 24 hr on extraplanar creatures (save Will -4 negates); killed or destroyed on creatures with up to %{lvl-10} HD; paralyzed for 1d10 min on creatures with up to %{lvl-5} HD; slowed for 2d4 rd on creatures with up to %{lvl-1} HD; deafened for 1d4 rd on creatures with up to %{lvl} HD"',
  'Dimension Door':
    'School="Conjuration (Teleportation)" ' +
    'Level=Assassin4,B4,Travel4,S4,W4 ' +
    'Description=' +
      '"Teleports self, held objects (save Will negates), and %{lvl//3} willing Medium creature%{lvl>6?\'s\':\'\'} %{400+lvl*40}\'"',
  'Dimensional Anchor':
    'School=Abjuration ' +
    'Level=C4,S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Ranged touch attack bars extradimensional travel for %{lvl} min"',
  'Dimensional Lock':
    'School=Abjuration ' +
    'Level=C8,S8,W8 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Bars extradimensional travel within a 20\' radius for %{lvl} days"',
  'Diminish Plants':
    'School=Transmutation ' +
    'Level=D3,R3 ' +
    'Description=' +
      '"Prunes normal vegetation in a %{400+lvl*40}\' radius or stunts the growth of normal plants in a 1/2 mile radius for 1 year"',
  'Discern Lies':
    'School=Divination ' +
    'Level=C4,P3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Reveals lies from %{lvl} creatures in a 15\' radius (save Will negates) for concentration up to %{lvl} rd"',
  'Discern Location':
    'School=Divination ' +
    'Level=C8,Knowledge8,S8,W8 ' +
    'Description=' +
      '"Reveals the exact location of a familiar creature or object or of the past owner of a held item"',
  'Disguise Self':
    'School="Illusion (Glamer)" ' +
    'Level=Assassin1,B1,Trickery1,S1,W1 ' +
    'Description=' +
      '"Changes the appearance of self (save Will upon interaction disbelieves) and gives +10 Disguise, for %{lvl*10} min"',
  'Disintegrate':
    'School=Transmutation ' +
    'Level=Destruction7,S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Ranged touch attack inflicts %{lvl*2<?40}d6 HP, turning a slain target to dust, or disintegrates a 10\' cube of matter (save Fortitude inflicts 5d6 HP)"',
  'Dismissal':
    'School=Abjuration ' +
    'Level=C4,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Sends the target to its native plane or (20% chance) to another random plane (save Will + %{lvl} - target HD negates)"',
  'Dispel Chaos':
    'School="Abjuration [Lawful]" ' +
    'Level=C5,Law5,P4 ' +
    'Description=' +
      '"Gives self a +4 deflection bonus to Armor Class vs. chaotic creatures for %{lvl} rd; can end the spell early with a touch that dismisses a chaotic creature (save Will negates), a chaotic spell, or a spell cast by a chaotic caster"',
  'Dispel Evil':
    'School="Abjuration [Good]" ' +
    'Level=C5,Good5,P4 ' +
    'Description=' +
      '"Gives self a +4 deflection bonus to Armor Class vs. evil creatures for %{lvl} rd; can end the spell early with a touch that dismisses an evil creature (save Will negates), an evil spell, or a spell cast by an evil caster"',
  'Dispel Good':
    'School="Abjuration [Evil]" ' +
    'Level=C5,Evil5 ' +
    'Description=' +
      '"Gives self a +4 deflection bonus to Armor Class vs. good creatures for %{lvl} rd; can end the spell early with a touch that dismisses a good creature (save Will negates), a good spell, or a spell cast by a good caster"',
  'Dispel Law':
    'School="Abjuration [Chaotic]" ' +
    'Level=C5,Chaos5 ' +
    'Description=' +
      '"Gives self a +4 deflection bonus to Armor Class vs. lawful creatures for %{lvl} rd; can end the spell early with a touch that dismisses a lawful creature (save Will negates), a lawful spell, or a spell cast by a lawful caster"',
  'Dispel Magic':
    'School=Abjuration ' +
    'Level=B3,C3,D4,Magic3,P3,S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Allows a successful caster level check (+10 maximum) vs. a DC of 11 + caster level to cancel an ongoing targeted spell, suppress a magic item for 1d4 rd, cancel 1 spell on each creature in a 20\' radius, or disrupt a foe\'s spell casting"',
  'Greater Dispel Magic':
    'School=Abjuration ' +
    'Level=B5,C6,D6,S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Allows a successful caster level check (+20 maximum) vs. a DC of 11 + caster level to cancel an ongoing targeted spell, suppress a magic item for 1d4 rd, cancel 1 spell on each creature in a 20\' radius, or disrupt a foe\'s spell casting"',
  'Displacement':
    'School="Illusion (Glamer)" ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Makes the touched creature\'s location appear to be shifted (save Will negates), inflicting a 50% miss chance on foe attacks, for %{lvl} rd" ' +
    'Liquid=Potion',
  'Disrupt Undead':
    'School=Necromancy ' +
    'Level=S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attack on an undead target inflicts 1d6 HP positive energy"',
  'Disrupting Weapon':
    'School=Transmutation ' +
    'Level=C5 ' +
    'Description=' +
      '"Enspells the touched weapon (save Will negates) so that hits with it destroy undead with up to %{lvl} HD (save Will negates) for %{lvl} rd"',
  'Divination':
    'School=Divination ' +
    'Level=C4,Knowledge4 ' +
    'Description=' +
      '"Gives a %{(lvl+70)<?90}% chance to learn useful advice on a proposed action up to 1 week in the future"',
  'Divine Favor':
    'School=Evocation ' +
    'Level=C1,P1 ' +
    'Description="Gives self +%{lvl//3<?3>?1} attacks and damage for 1 min"',
  'Divine Power':
    'School=Evocation ' +
    'Level=C4,War4 ' +
    'Description=' +
      '"Gives self BAB +%{lvl}, +6 Strength, and %{lvl} temporary hit points for %{lvl} rd"',
  'Dominate Animal':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Animal3,D3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target animal to obey mental commands (save Will negates) for %{lvl} rd"',
  'Dominate Monster':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target creature to obey mental commands (save Will negates) for %{lvl} days; concentration allows receiving sensory info from the target"',
  'Dominate Person':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B4,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target humanoid to obey mental commands (save Will negates) for %{lvl} days; concentration allows receiving sensory info from the target"',
  'Doom':
    'School="Necromancy [Fear,Mind-Affecting]" ' +
    'Level=Blackguard1,C1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Makes the living target shaken (save Will negates), inflicting -2 attacks, damage, saves, and checks, for %{lvl} min"',
  'Dream':
    'School="Illusion (Phantasm) [Mind-Affecting]" ' +
    'Level=B5,S5,W5 ' +
    'Description="Allows the touched living creature to send a message to a sleeping target"',

  "Eagle's Splendor":
    'School=Transmutation ' +
    'Level=B2,Blackguard2,C2,P2,S2,W2 ' +
    'Description=' +
      '"Gives touched +4 Charisma (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  "Mass Eagle's Splendor":
    'School=Transmutation ' +
    'Level=B6,C6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain +4 Charisma (save Will negates) for %{lvl} min"',
  'Earthquake':
    'School="Evocation [Earth]" ' +
    'Level=C8,D8,Destruction8,Earth7 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Causes an intense tremor to shake an 80\' radius for 1 rd, prohibiting movement, breaking spell concentration (DC 20 + spell level concentration negates), collapsing caverns, cliffs, and structures that inflict 8d6 HP (save Reflex DC 15 half) and pin creatures in the rubble, knocking down creatures on open ground (save Reflex DC 15 negates) and opening fissures with a 25% chance to fall in (save Reflex DC 20 negates); pinned creatures suffer 1d6 HP nonlethal each min until unconscious, then 1d6 HP lethal each min (save Constitution DC 15 negates)"',
  'Elemental Swarm':
    'School="Conjuration (Summoning)" ' + // NOTE: one of [Air,Earth,Fire,Water]
    'Level=Air9,D9,Earth9,Fire9,Water9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Summons at 10-min intervals from a chosen elemental plane a series of obedient elementals: 2d4 large; 1d4 huge; 1 greater, for %{lvl*10} min"',
  'Endure Elements':
    'School=Abjuration ' +
    'Level=Adept1,C1,D1,P1,R1,Sun1,S1,W1 ' +
    'Description=' +
      '"Allows touched to remain comfortable between -50F and 140F (save Will negates) for 24 hr" ' +
    'Liquid=Potion',
  'Energy Drain':
    'School=Necromancy ' +
    'Level=C9,S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attack inflicts 2d4 negative levels (save Fortitude for each level after 24 hr negates; failure makes the loss permanent); an undead target instead gains 2d4x5 temporary hit points for 1 hr"',
  'Enervation':
    'School=Necromancy ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attack inflicts 1d4 negative levels for %{lvl<?15} hr; an undead target instead gains 1d4x5 temporary hit points for 1 hr"',
  'Enlarge Person':
    'School=Transmutation ' +
    'Level=Strength1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the target humanoid to double in size (save Fortitude negates), gaining 8x weight, +2 Strength, -2 Dexterity, -1 attacks, and a -1 size penalty to Armor Class, for %{lvl} min" ' +
    'Liquid=Potion',
  'Mass Enlarge Person':
    'School=Transmutation ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl} target humanoids in a 15\' radius to double in size (save Fortitude negates), gaining 8x weight, +2 Strength, -2 Dexterity, -1 attacks, and a -1 size penalty to Armor Class, for %{lvl} min"',
  'Entangle':
    'School=Transmutation ' +
    'Level=D1,Plant1,R1 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Causes vegetation in a 40\' radius to entangle creatures (save Reflex inflicts half Speed; DC 20 Strength or Escape Artist breaks an entanglement) for %{lvl} min"',
  'Enthrall':
    'School="Enchantment (Charm) [Language-Dependent,Mind-Affecting,Sonic]" ' +
    'Level=B2,C2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Captivates listeners (save Will negates) for concentration up to 1 hr plus 1d3 rd; attacking an enthralled creature ends the spell for all, and creatures who save can attempt a Charisma check to end it for others"',
  'Entropic Shield':
    'School=Abjuration ' +
    'Level=C1,Luck1 ' +
    'Description=' +
      '"Causes ranged attacks on self to suffer a 20% miss chance for %{lvl} min"',
  'Erase':
    'School=Transmutation ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes 2 pages of writing to vanish; magical writing requires a successful DC 15 caster level check"',
  'Ethereal Jaunt':
    'School=Transmutation ' +
    'Level=C7,S7,W7 ' +
    'Description="Makes self ethereal for %{lvl} rd"',
  'Etherealness':
    'School=Transmutation ' +
    'Level=C9,S9,W9 ' +
    'Description="Makes self and %{lvl//3} willing creatures ethereal for %{lvl} min"',
  'Expeditious Retreat':
    'School=Transmutation ' +
    'Level=B1,S1,W1 ' +
    'Description="Gives self a +30 land Speed for %{lvl} min"',
  'Explosive Runes':
    'School="Abjuration [Force]" ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"Creates runes that inflict 6d6 HP force in a 10\' radius when read by an unauthorized person (save Reflex half; creatures adjacent to the runes automatically fail)"',
  'Eyebite':
    'School="Necromancy [Evil]" ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"Inflicts on 1 living target per rd for %{lvl//3} rd a set of effects (save Fortitude negates): sickened for %{lvl*10} min; panicked for 1d4 rd and shaken for %{lvl*10} min on creatures with up to 9 HD; comatose for %{lvl*10} min on creatures with up to 4 HD"',

  'Fabricate':
    'School=Transmutation ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates finished items from %{lvl*10} cubic feet of raw materials, or %{lvl} cubic feet if working with minerals"',
  'Faerie Fire':
    'School="Evocation [Light]" ' +
    'Level=D1 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Causes creatures in a 5\' radius to glow for %{lvl} min, negating concealment from darkness, blurring, displacement, and invisibility"',
  'False Life':
    'School=Necromancy ' +
    'Level=Assassin3,S2,W2 ' +
    'Description=' +
      '"Gives self 1d10+%{lvl<?10} temporary hit points for %{lvl} hr"',
  'False Vision':
    'School="Illusion (Glamer)" ' +
    'Level=B5,Trickery5,S5,W5 ' +
    'Description=' +
      '"Causes scrying of a touched 40\' radius within %{lvl} hr to show a crafted illusion"',
  'Fear':
    'School="Necromancy [Fear,Mind-Affecting]" ' +
    'Level=B3,S4,W4 ' +
    'Description=' +
      '"30\' cone causes creatures to flee for %{lvl} rd (save Will inflicts shaken for 1 rd)"',
  'Feather Fall':
    'School=Transmutation ' +
    'Level=Assassin1,B1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Slows %{lvl} falling targets in a 10\' radius to 60\' per rd (save Will negates) for %{lvl} rd"',
  'Feeblemind':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Permanently lowers the target\'s Intelligence and Charisma to 1 (save Will negates; arcane casters have a -4 penalty on the save)"',
  'Find The Path':
    'School=Divination ' +
    'Level=B6,C6,D6,Knowledge6,Travel6 ' +
    'Description=' +
      '"Reveals to the touched creature the most direct route to a specified location, as well as how to bypass any traps that would slow progress, (save Will negates) for %{lvl*10} min"',
  'Find Traps':
    'School=Divination ' +
    'Level=C2 ' +
    'Description=' +
      '"Gives self +%{lvl//2<?10} Search to uncover traps for %{lvl} min"',
  'Finger Of Death':
    'School="Necromancy [Death]" ' +
    'Level=D8,S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Slays the target (save Fortitude inflicts 3d6+%{lvl} HP)"',
  'Fire Seeds':
    'School="Conjuration (Creation) [Fire]" ' +
    'Level=D6,Fire6,Sun6 ' +
    'Description=' +
      '"Changes 4 touched acorns into grenades that can be thrown up to 100\' for ranged touch attacks that inflict %{lvl<?20}d6 HP fire in total, plus 1 HP of splash per die (save Reflex half for splash), or 8 touched holly berries into bombs that detonate on command to inflict 1d8+%{lvl} HP fire in a 5\' radius each (save Reflex half), for %{lvl*10} min"',
  'Fire Shield':
    'School=Evocation ' + // NOTE: one of [Cold,Fire]
    'Level=Fire5,Sun4,S4,W4 ' +
    'Description=' +
      '"Envelopes self in cold or hot flames for %{lvl} rd; they inflict 1d6+%{lvl<?15} HP cold or fire on non-reach melee attackers (SR may negate) and either reduce heat or cold damage taken by half or negate it entirely with success on an allowed Reflex save"',
  'Fire Storm':
    'School="Evocation [Fire]" ' +
    'Level=C8,D7,Fire7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' %{lvl*20} cubic foot area inflicts %{lvl<?20}d6 HP fire (save Reflex half; the fire does not harm vegetation or chosen plant creatures)"',
  'Fire Trap':
    'School="Abjuration [Fire]" ' +
    'Level=D2,S4,W4 ' +
    'Description=' +
      '"Causes the touched object to inflict 1d4+%{lvl<?20} HP fire in a 5\' radius (save Reflex half) when opened by an unauthorized creature"',
  'Fireball':
    'School="Evocation [Fire]"' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R%{400+lvl*40}\' 20\' radius inflicts %{lvl<?10}d6 HP fire (save Reflex half)"',
  'Flame Arrow':
    'School="Transmutation [Fire]" ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes each projectile in a collection of up to 50 to inflict +1d6 HP fire for %{lvl*10} min" ' +
    'Liquid=Oil',
  'Flame Blade':
    'School="Evocation [Fire]" ' +
    'Level=D2 ' +
    'Description=' +
      '"Allows self to make melee touch attacks with a conjured weapon that inflicts 1d8+%{lvl//2<?10} HP fire for %{lvl} min"',
  'Flame Strike':
    'School="Evocation [Fire]" ' +
    'Level=C5,D4,Sun5,War5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 10\' radius, 40\' high cylinder inflicts %{lvl<?15}d6 HP (save Reflex half), half fire and half divine power"',
  'Flaming Sphere':
    'School="Evocation [Fire]" ' +
    'Level=D2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 5\' diameter sphere inflicts 2d6 HP fire (save Reflex negates) for %{lvl} rd; can be directed to jump 30\' and move 30\' per rd"',
  'Flare':
    'School="Evocation [Light]" ' +
    'Level=B0,D0,S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Dazzles the target (save Fortitude negates) for 1 min"',
  'Flesh To Stone':
    'School=Transmutation ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Permanently changes the target creature into a statue (save Fortitude negates)"',
  'Floating Disk':
    'School="Evocation [Force]" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a 3\'-diameter, 1\\" thick force disk that can hold %{lvl*100} lbs and follows self at a 5\' distance, 3\' off the ground, for %{lvl} hr"',
  'Fly':
    'School=Transmutation ' +
    'Level=Travel3,S3,W3 ' +
    'Description=' +
      '"Gives touched a 60\' fly Speed (save Will negates) for %{lvl} min, after which it floats downward 60\' per rd for 1d6 rd" ' +
    'Liquid=Potion',
  'Fog Cloud':
    'School="Conjuration (Creation)" ' +
    'Level=D2,S2,W2,Water2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 20\' radius, 20\' high cylinder of fog that obscures vision, giving a 20% miss chance on attacks within 5\' and a 50% miss chance on more distant attacks, for %{lvl*10} min"',
  'Forbiddance':
    'School=Abjuration ' +
    'Level=C6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Permanently protects a %{lvl*60} cubic foot area to bar planar travel and inflict 6d6 HP or 12d6 HP (save Will half; password negates) on creatures who enter if their alignments differ in 1 or 2 dimensions"',
  'Forcecage':
    'School="Evocation [Force]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Traps targets in a 20\' cage or a 10\' windowless cell for %{lvl*2} hr"',
  'Forceful Hand':
    'School="Evocation [Force]" ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\' hand (Armor Class 20, %{hitPoints} hit points) that gives +4 Armor Class vs. a target, slows creatures weighing up to 2,000 lbs who push past it to half Speed, can perform a +14 Bull Rush, and can be redirected between targets as a move action, for %{lvl} rd"',
  'Foresight':
    'School=Divination ' +
    'Level=D9,Knowledge9,S9,W9 ' +
    'Description=' +
      '"Gives self warnings of impending danger to the touched creature (save Will negates) for %{lvl*10} min; casting on self also gives a +2 insight bonus to Armor Class and Reflex saves and negates surprise and flat-footed"',
  "Fox's Cunning":
    'School=Transmutation ' +
    'Level=Assassin2,B2,S2,W2 ' +
    'Description=' +
      '"Gives touched +4 Intelligence (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  "Mass Fox's Cunning":
    'School=Transmutation ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain +4 Intelligence (save Will negates) for %{lvl} min"',
  'Freedom':
    'School=Abjuration ' +
    'Level=S9,W9 ' +
    'Description='+
      '"R%{25+lvl//2*5}\' Releases the target from movement restrictions (save Will negates)"',
  'Freedom Of Movement':
    'School=Abjuration ' +
    'Level=Assassin4,B4,Blackguard4,C4,D4,Luck4,R4,Travel4 ' +
    'Description=' +
      '"Allows touched to ignore movement impediments, escape grapples, and move normally when underwater, (save Will negates) for %{lvl*10} min"',
  'Freezing Sphere':
    'School="Evocation [Cold]" ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{400+lvl*40}\' 10\' radius inflicts %{lvl<?15}d6 HP cold, or %{lvl<?15}d8 HP cold to elemental water creatures, (save Reflex half) and freezes %{(lvl<?15)*100} square feet of water to a depth of 6\\" for %{lvl} rd; can delay the effects of the spell for up to %{lvl} rd"',

  'Gaseous Form':
    'School=Transmutation ' +
    'Level=Air3,B3,S3,W3 ' +
    'Description=' +
      '"Causes the willing touched corporeal creature to become insubstantial, losing its armor bonus to Armor Class, any supernatural abilities, ability to manipulate objects, and ability to cast spells with components, but gaining DR 10/magic, immunity to poison and critical hits, a 10\' fly Speed, and the ability to pass through small openings, for %{lvl*2} min" ' +
    'Liquid=Potion',
  'Gate':
    'School=Conjuration ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=C9,S9,W9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 5\'-20\' diameter disk passage to another plane for concentration up to %{lvl} rd and, at the cost of 1000 XP, allows summoning extraplanar creatures&mdash;a named creature, a single creature of a named kind, or up to %{lvl*2} HD of a named kind; a single creature with up to %{lvl*2} HD or multiple creatures with up to %{lvl} HD total can be compelled to perform a service"',
  'Geas/Quest':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]"  ' +
    'Level=B6,C6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Compels the living target to complete a specified task within %{lvl} days, suffering 3d6 HP and sickened (save Fortitude HP only) for each 24 hr spent without obeying; the sickness ends 24 hr after resuming the task"',
  'Lesser Geas':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]"  ' +
    'Level=B3,S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Compels a living target with up to 7 HD to complete a specified task (save Will negates) within %{lvl} days, suffering -2 to each ability score (-8 maximum, and no score can drop below 1) for each 24 hr spent without obeying; this affliction ends 24 hr after resuming the task"',
  'Gentle Repose':
    'School=Necromancy ' +
    'Level=C2,S3,W3 ' +
    'Description=' +
      '"Preserves a touched corpse from decay (save Will negates) for %{lvl} days"',
  'Ghost Sound':
    'School="Illusion (Figment)" ' +
    'Level=Adept0,Assassin1,B0,S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Produces the sound volume of %{lvl*4<?20} humans (save Will upon interaction disbelieves) for %{lvl} rd"',
  'Ghoul Touch':
    'School=Necromancy ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"Melee touch attack paralyzes a living humanoid and causes it to emit a stench (save Fortitude negates) that sickens creatures other than self in a 10\' radius (save Fortitude negates) for 1d6+2 rd"',
  'Giant Vermin':
    'School=Transmutation ' +
    'Level=C4,D4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes 3 centipedes, 2 spiders, or 1 scorpion in a 15\' radius to grow to %{lvl<10?\'Medium\':lvl<14?\'Large\':lvl<18?\'Huge\':lvl<20?\'Gargantuan\':\'Colossal\'} size and obey simple commands for %{lvl} min"',
  'Glibness':
    'School=Transmutation ' +
    'Level=Assassin4,B3 ' +
    'Description=' +
      '"Gives self +30 Bluff with lies and SR %{lvl+15} vs. magical lie detection for %{lvl*10} min"',
  'Glitterdust':
    'School="Conjuration (Creation)" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Outlines and blinds creatures in a 10\' radius (save Will outlined only) for %{lvl} rd"',
  'Globe Of Invulnerability':
    'School=Abjuration ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"Bars the effects of spells of up to 4th level within a 10\' radius around self for %{lvl} rd"',
  'Lesser Globe Of Invulnerability':
    'School=Abjuration ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"Bars the effects of spells of up to 3rd level within a 10\' radius around self for %{lvl} rd"',
  'Glyph Of Warding':
    'School=Abjuration ' +
    'Level=C3 ' +
    'Description=' +
      '"Creates a glyph that causes creatures with specified characteristics who enter a %{lvl*5} square foot area or open a warded object to trigger a blast that inflicts %{lvl//2<?5}d8 HP of a choice of acid, cold, fire, electricity, or sonic in a 5\' radius (save Reflex half; password negates) or a harmful spell of up to 3rd level"',
  'Greater Glyph Of Warding':
    'School=Abjuration ' +
    'Level=C6 ' +
    'Description=' +
      '"Creates a glyph that causes creatures with specified characteristics who enter a %{lvl*5} square foot area or open a warded object to trigger a blast that inflicts %{lvl//2<?10}d8 HP of a choice of acid, cold, fire, electricity, or sonic in a 5\' radius (save Reflex half; password negates) or a harmful spell of up to 6th level"',
  'Good Hope':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Gives %{lvl} living targets in a 15\' radius +2 attacks, weapon damage, saves, and checks (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  'Goodberry':
    'School=Transmutation ' +
    'Level=D1 ' +
    'Description=' +
      '"Transforms 2d4 target berries so that they each provide a full meal and restore 1 hit point for %{lvl} day%{lvl>1?\'s\':\'\'}"',
  'Grasping Hand':
    'School="Evocation [Force]" ' +
    'Level=Strength7,S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\' hand (Armor Class 20, %{hitPoints} hit points) that gives +4 Armor Class vs. a target, slows creatures weighing up to 2,000 lbs who push past it to half Speed, can perform a +16 Bull Rush and a +%{lvl+14} Grapple, and can be redirected between targets as a move action, for %{lvl} rd"',
  'Grease':
    'School="Conjuration (Creation)" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Coats a 10\' square with grease, inflicting falls (save Reflex negates and allows a DC 10 Balance check to move at half Speed), or coats a target object with grease (save Reflex negates for possessed items), causing them to be dropped (save Reflex negates each rd), for %{lvl} rd"',
  'Guards And Wards':
    'School=Abjuration ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"Protects a %{lvl*200}\' sq area with foggy corridors, <i>Arcane Lock</i> on all doors, stairs clogged with webs that reappear 10 min after burning, intersections that inflict confused direction choices 50% of the time, %{lvl} concealed doors (save Will disbelieves if interacted with), and a choice of 4 instances of <i>Dancing Lights</i>, 2 instances of <i>Magic Mouth</i>, 2 instances of <i>Stinking Cloud</i>, one instance of <i>Gust Of Wind</i>, or one instance of <i>Suggestion</i>, for %{lvl*2} hr"',
  'Guidance':
    'School=Divination ' +
    'Level=Adept0,C0,D0 ' +
    'Description=' +
      '"Gives touched +1 on an attack, save, or skill check within 1 min (save Will negates)"',
  'Gust Of Wind':
    'School="Evocation [Air]" ' +
    'Level=D2,S2,W2 ' +
    'Description=' +
      '"Creates a 60\' line of wind for 1 rd that moves objects, extinguishes unprotected flames, knocks down Small and smaller creatures, and halts Medium ones (save Fortitude negates); Tiny creatures are also pushed 1d4x10\', suffering 1d4 HP nonlethal per 10\'; flying Medium, Small, or Tiny creatures are instead pushed 1d6x5\', 1d6x10\', or 2d6x10\', with Tiny flying creatures also suffering 2d6 HP nonlethal"',

  'Hallow':
    'School="Evocation [Good]" ' +
    'Level=C5,D5 ' +
    'Description=' +
      '"40\' radius around the touched structure or site gives a +2 deflection bonus to Armor Class and +2 saves vs. evil, suppresses existing mental control and possession, gives immunity to new attempts to control or possess, bars contact by summoned evil creatures, prevents undead creation, gives +4 to turn and -4 to control undead, and evokes a chosen spell upon specified creatures for 1 year"',
  'Hallucinatory Terrain':
    'School="Illusion (Glamer)" ' +
    'Level=B4,S4,W4 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Changes the look, sound, and smell of %{lvl*30} cubic feet of terrain (save Will upon interaction disbelieves) for %{lvl*2} hr"',
  'Halt Undead':
    'School=Necromancy ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Immobilizes 3 undead in a 15\' radius (save Will for intelligent undead negates) for %{lvl} rd; attacking a held creature ends the spell"',
  'Harm':
    'School=Necromancy ' +
    'Level=C6,Destruction6 ' +
    'Description=' +
      '"Melee touch attack inflicts %{lvl*10<?150} HP (save Will half), leaving the target with at least 1 hit point; undead instead regain the same amount"',
  'Haste':
    'School=Transmutation ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain an extra attack at full BAB during a full-attack action, +1 attacks, a +1 dodge bonus to Armor Class, +1 Reflex saves, and +30 Speed (save Fortitude negates) for %{lvl} rd" ' +
    'Liquid=Potion',
  'Heal':
    'School="Conjuration (Healing)" ' +
    'Level=Adept5,C6,D7,Healing6 ' +
    'Description=' +
      '"Touched regains %{lvl*10<?150} hit points and recovers from ability damage, blinded, confused, dazed, dazzled, deafened, diseased, exhausted, fatigued, feebleminded, insanity, nauseated, poisoned, sickened, and stunned conditions; undead instead suffer the same amount (save Will negates)"',
  'Mass Heal':
    'School="Conjuration (Healing)" ' +
    'Level=C9,Healing9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Targets in a 15\' radius regain %{lvl*10<?150} hit points and recover from ability damage, blinded, confused, dazed, dazzled, deafened, diseased, exhausted, fatigued, feebleminded, insanity, nauseated, poisoned, sickened, and stunned conditions; undead instead suffer the same amount (save Will negates)"',
  'Heal Mount':
    'School="Conjuration (Healing)" ' +
    'Level=P3 ' +
    'Description=' +
      '"Touched mount regains %{lvl*10<?150} hit points and recovers from ability damage, blinded, confused, dazed, dazzled, deafened, diseased, exhausted, fatigued, feebleminded, insanity, nauseated, poisoned, sickened, and stunned conditions"',
  'Heat Metal':
    'School="Transmutation [Fire]" ' +
    'Level=D2,Sun2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes metal equipment on %{lvl>3?lvl//2+\\" targets in a 15\' radius\\":\'the target\'}, or %{lvl*25} lb of metal in a 15\' radius, to inflict 0, 1d4, 2d4, 2d4, 2d4, 1d4, and 0 HP fire over 7 rd (save Will negates); a target not in contact with metal instead suffers 1 or 2 HP fire in the second through sixth rd"',
  'Helping Hand':
    'School=Evocation ' +
    'Level=C3 ' +
    'Description=' +
      '"Creates a ghostly hand that leads a described target found within 5 miles to self for %{lvl} hr"',
  "Heroes' Feast":
    'School="Conjuration [Creation]" ' +
    'Level=B6,C6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates food for %{lvl} creatures that cures sickness and disease and gives 1d8+%{lvl//2<?10} temporary hit points, +1 attacks and Will saves, and immunity to poison and fear, for 12 hr"',
  'Heroism':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2,S3,W3 ' +
    'Description=' +
      '"Gives touched +2 attacks, saves, and skill checks (save Will negates) for %{lvl*10} min" ' +
    'Liquid=Potion',
  'Greater Heroism':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B5,S6,W6 ' +
    'Description=' +
      '"Gives touched +4 attacks, saves, and skill checks, %{lvl<?20} temporary hit points, and immunity to fear (save Will negates) for %{lvl} min"',
  'Hide From Animals':
    'School=Abjuration ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"Makes %{lvl} touched imperceptible to animals (save Will negates) for %{lvl*10} min; attacking any creature ends the spell for all" ' +
    'Liquid=Potion',
  'Hide From Undead':
    'School=Abjuration ' +
    'Level=C1 ' +
    'Description=' +
      '"Makes %{lvl} touched imperceptible to undead (save Will negates; intelligent undead can perceive the target with a successful Will save) for %{lvl*10} min; turning or touching an undead or attacking any creature ends the spell for all" ' +
    'Liquid=Potion',
  'Hideous Laughter':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B1,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes a target with an Intelligence of at least 3 to fall into uncontrollable laughter (save Will negates, creatures of a different type than the caster have +4 on the save) for %{lvl} rd"',
  'Hold Animal':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Animal2,D2,R2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Paralyzes the target animal (save Will negates; additional saves each rd end) for %{lvl} rd"',
  'Hold Monster':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B4,Law6,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Paralyzes the living target (save Will negates; additional saves each rd end) for %{lvl} rd"',
  'Mass Hold Monster':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Paralyzes target creatures in a 15\' radius (save Will negates; additional saves each rd end) for %{lvl} rd"',
  'Hold Person':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2,C2,S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Paralyzes the target humanoid (save Will negates; additional saves each rd end) for %{lvl} rd"',
  'Mass Hold Person':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Paralyzes target humanoids in a 15\' radius (save Will negates; additional saves each rd end) for %{lvl} rd"',
  'Hold Portal':
    'School=Abjuration ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Holds shut a door, gate, or window, adding +5 to the DC to force it, for %{lvl} min"',
  'Holy Aura':
    'School="Abjuration [Good]" ' +
    'Level=C8,Good8 ' +
    'Description=' +
      '"%{lvl} creatures within 20\' blind successful evil attackers (save Fortitude negates) and gain a +4 deflection bonus to Armor Class, +4 saves, SR 25 vs. evil spells and casters, suppression of existing mental control and possession, and immunity to new attempts to control or possess, for %{lvl} rd"',
  'Holy Smite':
    'School="Evocation [Good]" ' +
    'Level=Good4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Evil creatures in a 20\' radius suffer %{lvl//2<?5}d8 HP, or %{lvl<?10}d6 HP if they are outsiders, and are blinded for 1 rd (save Will half HP only); neutral creatures suffer half HP only (save Will half)"',
  'Holy Sword':
    'School="Evocation [Good]" ' +
    'Level=P4 ' +
    'Description=' +
      '"Touched weapon gains +5 attacks and damage and an additional +2d6 HP vs. evil foes, gives a +2 deflection bonus to Armor Class, +2 saves vs. evil creatures, suppresses mental control and possession and negates new attempts to control or possess, and bars contact by summoned evil creatures, for %{lvl} rd"',
  'Holy Word':
    'School="Evocation [Good,Sonic]" ' +
    'Level=C7,Good7 ' +
    'Description=' +
      '"Inflicts on nongood creatures within 40\' a set of effects: banishment for 24 hr (save Will -4 negates) on extraplanar creatures; killed or destroyed on creatures with up to %{lvl-10} HD; paralyzed for 1d10 min on creatures with up to %{lvl-5} HD; blinded for 2d4 rd on creatures with up to %{lvl-1} HD; deafened for 1d4 rd on creatures with up to %{lvl} HD"',
  'Horrid Wilting':
    'School=Necromancy ' +
    'Level=S8,W8,Water8 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Living creatures in a 30\' radius suffer %{lvl<?20}d6 HP, or %{lvl<?20}d8 HP for plants or water elementals (save Fortitude half)"',
  'Hypnotic Pattern':
    'School="Illusion (Pattern) [Mind-Affecting]" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Fascinates 2d4+%{lvl<?10} HD of creatures in a 10\' radius (save Will negates), working upward from those with the fewest HD, for concentration + 2 rd"',
  'Hypnotism':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Fascinates and makes suggestible 2d4 HD of creatures in a 15\' radius (save Will negates; +2 if in combat and -2 if only 1 creature is targeted), working upward from those with the fewest HD, for 2d4 rd"',

  'Ice Storm':
    'School="Evocation [Cold]" ' +
    'Level=D4,S4,W4,Water5 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Hail in a 20\'-radius, 40\' high cylinder inflicts 3d6 HP bludgeoning and 2d6 HP cold for 1 rd, then -4 Listen and half Speed for %{lvl} rd"',
  'Identify':
    'School=Divination ' +
    'Level=B1,Magic2,S1,W1 ' +
    'Description=' +
      '"Reveals the magic properties of a touched, non-artifact object"',
  'Illusory Script':
    'School="Illusion (Phantasm) [Mind-Affecting]" ' +
    'Level=Assassin2,B3,S3,W3 ' +
    'Description=' +
      '"Touched writing transmits a suggestion of up to 30 min duration to unauthorized readers (save Will negates) for %{lvl} days"',
  'Illusory Wall':
    'School="Illusion (Figment)" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a permanent illusionary 1\'x10\'x10\' surface (save Will upon interaction disbelieves)"',
  'Imbue With Spell Ability':
    'School=Evocation ' +
    'Level=C4,Magic4 ' +
    'Description=' +
      '"Gives the touched creature with Intelligence of at least 5, Wisdom of at least 9, and 1, 3, or 5 HD the ability to cast 1st, 2x1st, or 2x1st+2nd level spells chosen from self prepared abjuration, divination, and healing cleric spells (save Will negates); the <i>Imbue With Spell Ability</i> spell slot cannot be recovered until these spells are cast or dismissed"',
  'Implosion':
    'School=Evocation ' +
    'Level=C9,Destruction9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Slays 1 corporeal target per rd (save Fortitude negates) for concentration up to 4 rd"',
  'Imprisonment':
    'School=Abjuration ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"Entombs the touched creature deep within the ground (save Will negates; familiar creatures have a -4 penalty on the save), locatable only via <i>Discern Location</i> or <i>Wish</i>, until a <i>Freedom</i> spell is cast in the same locale"',
  'Incendiary Cloud':
    'School="Conjuration (Creation) [Fire]" ' +
    'Level=Fire8,S8,W8 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Fire in a 20\'-radius, 20\' high cylinder obscures vision, inflicts 4d6 HP fire (save Reflex half), and moves away 10\' per rd (or up to 60\' with concentration) for %{lvl} rd"',
  'Inflict Critical Wounds':
    'School=Necromancy ' +
    'Level=Blackguard4,C4,Destruction4 ' +
    'Description=' +
      '"Touched suffers 4d8+%{lvl<?20} HP (save Will half); undead instead regain the same amount"',
  'Mass Inflict Critical Wounds':
    'School=Necromancy ' +
    'Level=C8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius suffer 4d8+%{lvl<?40} HP (save Will half); undead instead regain the same amount"',
  'Inflict Light Wounds':
    'School=Necromancy ' +
    'Level=Blackguard1,C1,Destruction1 ' +
    'Description=' +
      '"Touched suffers 1d8+%{lvl<?5} HP (save Will half); undead instead regain the same amount"',
  'Mass Inflict Light Wounds':
    'School=Necromancy ' +
    'Level=C5,Destruction5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius suffer 1d8+%{lvl<?25} HP (save Will half); undead instead regain the same amount"',
  'Inflict Minor Wounds':
    'School=Necromancy ' +
    'Level=C0 ' +
    'Description="Touched suffers 1 HP (save Will negates); undead instead regain the same amount"',
  'Inflict Moderate Wounds':
    'School=Necromancy ' +
    'Level=Blackguard2,C2 ' +
    'Description=' +
      '"Touched suffer 2d8+%{lvl<?10} HP (save Will half); undead instead regain the same amount"',
  'Mass Inflict Moderate Wounds':
    'School=Necromancy ' +
    'Level=C6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius suffer 2d8+%{lvl<?30} HP (save Will half); undead instead regain the same amount"',
  'Inflict Serious Wounds':
    'School=Necromancy ' +
    'Level=Blackguard3,C3 ' +
    'Description=' +
      '"Touched suffers 3d8+%{lvl<?15} HP (save Will half); undead instead regain the same amount"',
  'Mass Inflict Serious Wounds':
    'School=Necromancy ' +
    'Level=C7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius suffer 3d8+%{lvl<?35} HP (save Will half); undead instead regain the same amount"',
  'Insanity':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Permanently causes the living target to randomly: 10% attack the caster; 10% act normally; 30% babble; 20% flee; 30% attack the nearest creature (save Will negates)"',
  'Insect Plague':
    'School="Conjuration (Summoning)" ' +
    'Level=C5,D5 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Summons %{lvl//3<?6} locust swarms that inflict 2d6 HP for %{lvl} min"',
  'Instant Summons':
    'School="Conjuration (Summoning)" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Prepares an item weighing up to 10 lb and up to 6\' long to teleport to self when desired; if the item is held when summoned, the spell instead reveals the possessor"',
  'Interposing Hand':
    'School="Evocation [Force]" ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 10\' hand (Armor Class 20, %{hitPoints} hit points) that gives +4 Armor Class vs. a target, slows creatures weighing up to 2,000 lbs who push past it to half Speed, and can be redirected between targets as a move action, for %{lvl} rd"',
  'Invisibility':
    'School="Illusion (Glamer)" ' +
    'Level=Adept2,Assassin2,B2,Trickery2,S2,W2 ' +
    'Description=' +
      '"Makes touched invisible (save Will negates) for %{lvl} min; target attacking ends the spell" ' +
    'Liquid=Oil,Potion',
  'Greater Invisibility':
    'School="Illusion (Glamer)" ' +
    'Level=Assassin4,B4,S4,W4 ' +
    'Description="Makes touched invisible (save Will negates) for %{lvl} rd"',
  'Mass Invisibility':
    'School="Illusion (Glamer)" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Makes creatures in a 90\' radius invisible (save Will negates) for %{lvl} min; a creature moving more than 180\' from the nearest other member of the group ends the spell for that creature, and any affected creature attacking ends the spell for all"',
  'Invisibility Purge':
    'School=Evocation ' +
    'Level=C3 ' +
    'Description=' +
      '"Makes invisible objects and creatures within %{lvl*5}\' visible for %{lvl} min"',
  'Invisibility Sphere':
    'School="Illusion (Glamer)" ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Makes creatures within 10\' of touched invisible to others (save Will negates) for %{lvl} min; attacking or moving more than 10\' from the target ends the spell for that creature, and the target attacking ends the spell for all"',
  'Iron Body':
    'School=Transmutation ' +
    'Level=Earth8,S8,W8 ' +
    'Description=' +
      '"Transforms self into living iron for %{lvl} min, giving DR 15/adamantine, immunity to critical hits, electricity, stunning, and physiology and respiration effects, half damage from acid and fire, +6 Strength, unarmed attacks that inflict 1d%{size==\'Small\'?4:6} HP, -6 Dexterity, half Speed, 50% arcane spell failure, a -8 armor skill check penalty, 10x weight, inability to use potions or wind instruments, and vulnerability to special attacks that affect iron golems"',
  'Ironwood':
    'School=Transmutation ' +
    'Level=D6 ' +
    'Description=' +
      '"Makes a %{lvl*5} lb wooden object as strong as steel, or a %{lvl*5//2} lb object as strong as steel and +1 magic, for %{lvl} days"',
  'Irresistible Dance':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B6,S8,W8 ' +
    'Description=' +
      '"Causes the touched living creature to dance in place, suffering -4 Armor Class, loss of shield bonus to Armor Class, and -10 Reflex saves, for 1d4+1 rd"',

  'Jump':
    'School=Transmutation ' +
    'Level=Assassin1,D1,R1,S1,W1 ' +
    'Description=' +
      '"Gives touched +%{lvl<5?10:lvl<9?20:30} Jump (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',

  'Keen Edge':
    'School=Transmutation ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Doubles the threat range of the target piercing or slashing weapon or collection of up to 50 projectiles (save Will negates) for %{lvl*10} min" ' +
    'Liquid=Oil',
  'Knock':
    'School=Transmutation ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Opens a stuck, barred, locked, or magically held door, chest, or shackle and suppresses <i>Arcane Lock</i> for 10 min"',
  'Know Direction':
    'School=Divination ' +
    'Level=B0,D0 ' +
    'Description="Reveals the direction of north"',

  'Legend Lore':
    'School=Divination ' +
    'Level=B4,Knowledge7,S6,W6 ' +
    'Description=' +
      '"Reveals legends about a specified person, place, or object; requires minutes to weeks to cast depending on the familiarity of the target"',
  'Levitate':
    'School=Transmutation ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows using a move action each rd to raise or lower an unattended object or willing creature 20\' each rd for %{lvl} min" ' +
    'Liquid=Oil,Potion',
  'Light':
    'School="Evocation [Light]" ' +
    'Level=Adept0,B0,C0,D0,S0,W0 ' +
    'Description="Touched object emits a 20\' bright light for %{lvl*10} min"',
  'Lightning Bolt':
    'School="Evocation [Electricity]" ' +
    'Level=Adept3,S3,W3 ' +
    'Description=' +
      '"120\' line inflicts %{lvl<?10}d6 HP electricity (save Reflex half)"',
  'Limited Wish':
    // 'School=Universal ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Replicates a Sorcerer/Wizard spell of up 6th level or a spell from a different class of up to 5th level%{$\'features.School Specialization\'?\' (-1 level if from an opposition school)\':\'\'}, undoes the harmful effects of a spell, or produces another effect of similar power"',
  'Liveoak':
    'School=Transmutation ' +
    'Level=D6 ' +
    'Description=' +
      '"Transforms a touched oak into a treant guardian for %{lvl} days; only one casting of <i>Liveoak</i> can be active at a time"',
  'Locate Creature':
    'School=Divination ' +
    'Level=Assassin4,B4,S4,W4 ' +
    'Description=' +
      '"Reveals the direction of a visualized creature or kind of creature found within %{400+lvl*40}\' for %{lvl*10} min; running water blocks the spell"',
  'Locate Object':
    'School=Divination ' +
    'Level=B2,C3,Travel2,S2,W2 ' +
    'Description=' +
      '"Reveals the direction of a visualized object or kind of object found within %{400+lvl*40}\' for %{lvl} min; a sheet of lead blocks the spell"',
  'Longstrider':
    'School=Transmutation ' +
    'Level=D1,R1,Travel1 ' +
    'Description="Gives self +10 Speed for %{lvl} hr"',
  'Lullaby':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B0 ' +
    'Description=' +
      '"R%{100+lvl*10}\' 10\' radius inflicts -5 Listen, -5 Spot, and -2 Will vs. sleep (save Will negates) for concentration + %{lvl} rd"',

  'Mage Armor':
    'School="Conjuration (Creation) [Force]" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"Gives touched a +4 armor bonus to Armor Class (save Will negates) for %{lvl} hr" ' +
    'Liquid=Potion',
  'Mage Hand':
    'School=Transmutation ' +
    'Level=B0,S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows self to use move actions to move an unattended object weighing up to 5 lb 15\' per rd for concentration"',
  "Mage's Disjunction":
    'School=Abjuration ' +
    'Level=Magic9,S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 40\' radius dispels spells and spell-like effects, disenchants magic items (save Will negates), and gives a %{lvl}% chance to destroy antimagic fields and disenchant artifacts; disenchanting an artifact permanently strips self of spellcasting abilities (save Will DC 25 negates) and is likely to attract the attention of a powerful being"',
  "Mage's Faithful Hound":
    'School="Conjuration (Creation)" ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates an invisible dog that barks at Small and larger intruders who enter a 30\' radius, including those invisible or ethereal, and bites those who come with 5\' (magical +10 attack once per rd inflicts 2d6+3 HP piercing) for %{lvl} hr or until triggered + %{lvl} rd"',
  "Mage's Lucubration":
    'School=Transmutation ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"Makes prepared a spell of up to 5th level cast within the past 24 hr"',
  "Mage's Magnificent Mansion":
    'School="Conjuration (Creation)" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows self and designated creatures to enter an extradimensional dwelling with provisions for %{lvl*12} people for %{lvl*2} hr; the entrance becomes invisible once the door is closed from the inside"',
  "Mage's Private Sanctum":
    'School=Abjuration ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Shields a %{lvl*30} cubic foot area from outside scrying, vision, and hearing for 24 hr"',
  // See N.B. note for Clenched Fist.
  "Mage's Sword":
    'School="Evocation [Force]" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a force weapon that makes unattended +%{lvl+3+(\'lvl\'=~\'casterLevels.W\'?intelligenceModifier:charismaModifier)} attacks that inflict 4d6+3 HP force x2@19 on a designated foe for %{lvl} rd; can use a standard action to change its target; the first attack on each target is subject to SR, and the spell ends if the attack fails to overcome it"',
  'Magic Aura':
    'School="Illusion (Glamer)" ' +
    'Level=B1,Magic1,S1,W1 ' +
    'Description=' +
      '"Alters the magical aura of an object weighing up to %{lvl*5} lb for %{lvl} days; <i>Identify</i> and a successful Will save reveals the true aura"',
  'Magic Circle Against Chaos':
    'School="Abjuration [Lawful]" ' +
    'Level=C3,Law3,P3,S3,W3 ' +
    'Description=' +
      '"Either creates a 10\' emanation from the touched creature that suppresses mental control, prevents possession, gives a +2 deflection bonus to Armor Class and +2 saves vs. chaotic creatures (save Will negates), and bars contact and entry by nonlawful summoned creatures (SR negates) for %{lvl*10} min, or traps a nonlawful summoned creature (SR negates; additional tests each day end) for %{lvl*24} hr" ' +
    'Liquid=Potion',
  'Magic Circle Against Evil':
    'School="Abjuration [Good]" ' +
    'Level=C3,Good3,P3,S3,W3 ' +
    'Description=' +
      '"Either creates a 10\' emanation from the touched creature that suppresses mental control, prevents possession, gives a +2 deflection bonus to Armor Class and +2 saves vs. evil creatures (save Will negates), and bars contact and entry by nongood summoned creatures (SR negates) for %{lvl*10} min, or traps a nongood summoned creature (SR negates; additional tests each day end) for %{lvl*24} hr" ' +
    'Liquid=Potion',
  'Magic Circle Against Good':
    'School="Abjuration [Evil]" ' +
    'Level=Assassin3,C3,Evil3,S3,W3 ' +
    'Description=' +
      '"Either creates a 10\' emanation from the touched creature that suppresses mental control, prevents possession, gives a +2 deflection bonus to Armor Class and +2 saves vs. good creatures (save Will negates), and bars contact and entry by nonevil summoned creatures (SR negates) for %{lvl*10} min, or traps a nonevil summoned creature (SR negates; additional tests each day end) for %{lvl*24} hr" ' +
    'Liquid=Potion',
  'Magic Circle Against Law':
    'School="Abjuration [Chaotic]" ' +
    'Level=C3,Chaos3,S3,W3 ' +
    'Description=' +
      '"Either creates a 10\' emanation from the touched creature that suppresses mental control, prevents possession, gives a +2 deflection bonus to Armor Class and +2 saves vs. lawful creatures (save Will negates), and bars contact and entry by nonchaotic summoned creatures (SR negates) for %{lvl*10} min, or traps a nonchaotic summoned creature (SR negates; additional tests each day end) for %{lvl*24} hr" ' +
    'Liquid=Potion',
  'Magic Fang':
    'School=Transmutation ' +
    'Level=D1,R1 ' +
    'Description=' +
      '"Gives the touched living creature +1 attacks and damage when using a specified natural weapon (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  'Greater Magic Fang':
    'School=Transmutation ' +
    'Level=D3,R3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives the living target +%{lvl//4<?4} attacks and damage when using a specified natural weapon, or +1 attacks and damage when using any natural weapon, (save Will negates) for %{lvl} hr" ' +
    'Liquid=Potion',
  'Magic Jar':
    'School=Necromancy ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Transfers self soul into a gem or crystal from which it can detect life forces within %{lvl*10}\' and swap places with the soul of a target (save Will negates permanently) for %{lvl} hr"',
  'Magic Missile':
    'School="Evocation [Force]" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' %{lvl<3?\'Missile inflicts\':((lvl+1)//2<?5)+\\" missiles in a 15\' radius each inflict\\"} 1d4+1 HP force"',
  'Magic Mouth':
    'School="Illusion (Glamer)" ' +
    'Level=B1,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Enspells the target object or creature (save Will negates) so that a mouth appears on it and speaks up to 25 words in response to a specified trigger within %{lvl*15}\'"',
  'Magic Stone':
    'School=Transmutation ' +
    'Level=C1,D1,Earth1 ' +
    'Description=' +
      '"Enhances 3 touched stones (save Will negates) to attack at +1 and inflict 1d6+1 HP, or 2d6+2 HP vs. undead, within 30 min" ' +
    'Liquid=Oil',
  'Magic Vestment':
    'School=Transmutation ' +
    'Level=C3,Strength3,War3 ' +
    'Description=' +
      '"Enchants the touched armor, shield, or clothing to give a +%{lvl//4<?5} enhancement bonus to Armor Class (save Will negates) for %{lvl} hr" ' +
    'Liquid=Oil',
  'Magic Weapon':
    'School=Transmutation ' +
    'Level=Blackguard1,C1,P1,S1,W1,War1 ' +
    'Description=' +
      '"Enhances the touched weapon to make +1 attacks and inflict +1 HP (save Will negates) for %{lvl} min" ' +
    'Liquid=Oil',
  'Greater Magic Weapon':
    'School=Transmutation ' +
    'Level=C4,P3,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Enhances the target weapon or up to 50 projectiles in a container to make +%{lvl//4<?4} attacks and inflict +%{lvl//4<?4} HP (save Will negates) for %{lvl} hr" ' +
    'Liquid=Oil',
  'Major Creation':
    'School="Conjuration (Creation)" ' +
    'Level=Adept5,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a %{lvl} cubic foot vegetable or mineral object lasting %{lvl*2} hr (plant), %{lvl} hr (stone or metal), %{lvl*20} min (precious metal), %{lvl*10} min (gems), or %{lvl} rd (rare metal)"',
  'Major Image':
    'School="Illusion (Figment)" ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a %{(lvl+4)*10} cubic foot movable image with sound, smell, and thermal effects (save Will upon interaction disbelieves) for concentration + 3 rd"',
  'Make Whole':
    'School=Transmutation ' +
    'Level=C2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Repairs damage to a %{lvl*10} cubic foot object (save Will negates)"',
  'Mark Of Justice':
    'School=Necromancy ' +
    'Level=C5,P4 ' +
    'Description=' +
      '"Upon a specified trigger, permanently inflicts on touched a choice of -6 to an ability, -4 attacks, saves, and checks, or a 50% chance of losing its action each rd"',
  'Maze':
    'School="Conjuration (Teleportation)" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Transports the target to an extradimensional maze (minotaurs are immune) for 10 min; <i>Plane Shift</i> or a DC 20 Intelligence check ends"',
  'Meld Into Stone':
    'School="Transmutation [Earth]" ' +
    'Level=C3,D3 ' +
    'Description=' +
      '"Allows self to enter a block of stone for up to %{lvl*10} min, which permits hearing, but not seeing, outside events and casting spells on self; <i>Passwall</i> cast on the stone ends the spell; <i>Stone Shape</i> inflicts 3d6 HP without ending the spell; significant damage to the stone, <i>Stone To Flesh</i>, or expiration of the duration ends the spell and inflicts 5d6 HP; destruction of the stone or <i>Transmute Rock To Mud</i> ends the spell and inflicts death (save Fortitude DC 18 inflicts 5d6 HP for destruction and no damage for <i>Transmute Rock To Mud</i>)"',
  'Mending':
    'School=Transmutation ' +
    'Level=Adept0,B0,C0,D0,S0,W0 ' +
    'Description=' +
      '"R10\' Repairs minor damage to an object weighing up to 1 lb (save Will negates)"',
  'Message':
    'School="Transmutation [Language-Dependent]" ' +
    'Level=B0,S0,W0 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Allows self to exchange whispered messages with %{lvl} target%{lvl>1?\'s\':\'\'} for %{lvl*10} min; messages can circumvent barriers, but 1\' of stone, 1\\" of metal, a thin sheet of lead, or 3\' of wood or dirt blocks the spell"',
  'Meteor Swarm':
    'School="Evocation [Fire]" ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Ranged touch attack with each of 4 2\'-diameter spheres inflicts 2d6 HP bludgeoning, plus 6d6 HP fire in a 40\' radius (save Reflex half for creatures not hit by a meteor)"',
  'Mind Blank':
    'School=Abjuration ' +
    'Level=Protection8,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives the target immunity to divination, scrying, and mental effects (save Will negates) for 24 hr"',
  'Mind Fog':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B5,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 20\' radius, 20\' high cylinder of fog that inflicts -10 Wisdom and Will checks (save Will negates), lasting for 2d6 rd after exiting, for 30 min"',
  'Minor Creation':
    'School="Conjuration (Creation)" ' +
    'Level=Adept4,S4,W4 ' +
    'Description=' +
      '"Creates a %{lvl} cubic foot object made of vegetable matter that lasts for %{lvl} hr"',
  'Minor Image':
    'School="Illusion (Figment)" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a %{(lvl+4)*10} cubic foot movable image with sound (save Will upon interaction disbelieves) for concentration + 2 rd"',
  'Miracle':
    'School=Evocation ' +
    'Level=C9,Luck9 ' +
    'Description=' +
      '"Requests deity intercession to duplicate the effects of a cleric spell of up to 8th level, duplicate the effects of other spells of up to 7th level, undo the harmful affects of spells, or create effects of similar power; more powerful effects cost 5,000 XP to request"',
  'Mirage Arcana':
    'School="Illusion (Glamer)" ' +
    'Level=B5,S5,W5 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Changes the look, sound, touch, and smell of %{lvl*20} cubic feet of terrain and structures (save Will upon interaction disbelieves) for concentration + %{lvl} hr"',
  'Mirror Image':
    'School="Illusion (Figment)" ' +
    'Level=Adept2,B2,S2,W2 ' +
    'Description=' +
      '"Creates 1d4+%{lvl//3}%{lvl>14?\' (8 maximum)\':\'\'} copies of self that randomly misdirect attacks for %{lvl} min; the duplicates have Armor Class %{10+dexterityModifier+(size==\'Large\'?-1:size==\'Small\'?1:0)}, and an attack on one that hits destroys it"',
  'Misdirection':
    'School="Illusion (Glamer)" ' +
    'Level=Assassin3,B2,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes divination spells cast upon a target to show the auras of another selected object or creature (save Will by the diviner negates) for %{lvl} hr" ' +
    'Liquid=Potion',
  'Mislead':
    'School="Illusion (Figment,Glamer)" ' +
    'Level=B5,Luck6,Trickery6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Makes self invisible for %{lvl} rd and creates an illusory double (save Will upon interaction disbelieves) for concentration + 3 rd"',
  'Mnemonic Enhancer':
    'School=Transmutation ' +
    'Level=W4 ' +
    'Description=' +
      '"Allows self to memorize 3 additional spell levels or to retain a just-cast spell of up to 3rd level for 24 hr"',
  'Modify Memory':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Assassin4,B4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Erases, enhances, or changes 5 min of the living target\'s memory (save Will negates)"',
  'Moment Of Prescience':
    'School=Divination ' +
    'Level=Luck8,S8,W8 ' +
    'Description=' +
      '"Gives self a +%{lvl<?25} insight bonus to Armor Class or to an attack, check, or save once within %{lvl} hr"',
  'Mount':
    'School="Conjuration (Summoning)" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons a choice of riding horse or pony with a bit, bridle, and saddle that serves self for %{lvl*2} hr"',
  'Move Earth':
    'School="Transmutation [Earth]" ' +
    'Level=D6,S6,W6 ' +
    'Description="R%{400+lvl*40}\' Excavates 150\'x150\'x10\' of dirt every 10 min for up to 250 min"',

  'Neutralize Poison':
    'School="Conjuration (Healing)" ' +
    'Level=Adept3,B4,C4,D3,P4,R3 ' +
    'Description=' +
      '"Neutralizes each poison affecting touched and gives it immunity to poison, or neutralizes a poisonous creature or object, (save Will negates) for %{lvl*10} min" ' +
    'Liquid=Potion',
  'Nightmare':
    'School="Illusion (Phantasm) [Mind-Affecting,Evil]" ' +
    'Level=B5,S5,W5 ' +
    'Description=' +
      '"Inflicts on a specified sleeping living target 1d10 HP, fatigue, and an inability to regain arcane spells for 24 hr (save Will negates, modified from +10 to -10 depending on familiarity and connection with the target)"',
  'Nondetection':
    'School=Abjuration ' +
    'Level=Assassin3,R4,Trickery3,S3,W3 ' +
    'Description=' +
      '"Gives touched SR %{lvl+11} vs. divination (save Will negates), or self or a possession SR %{lvl+15}, for %{lvl} hr" ' +
    'Liquid=Potion',

  'Obscure Object':
    'School=Abjuration ' +
    'Level=B1,C3,S2,W2 ' +
    'Description=' +
      '"Gives a touched object immunity to divination (save Will negates) for 8 hr"',
  'Obscuring Mist':
    'School="Conjuration (Creation)" ' +
    'Level=Adept1,Air1,Assassin1,C1,D1,S1,W1,Water1 ' +
    'Description=' +
      '"Creates a 20\'-radius, 20\' high cylinder fog that obscures vision, giving a 20% miss chance on attacks within 5\' and a 50% chance on more distant attacks, for %{lvl} min"',
  'Open/Close':
    'School=Transmutation ' +
    'Level=B0,S0,W0 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Opens or closes an object weighing up to 30 lb (save Will negates)"',
  "Order's Wrath":
    'School="Evocation [Lawful]" ' +
    'Level=Law4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Chaotic creatures in a 30\' cube suffer %{lvl//2<?5}d8 HP, or %{lvl<?10}d6 HP if they are outsiders, and are dazed for 1 rd (save Will half HP only); neutral creatures suffer half HP only (save Will half)"',
  'Overland Flight':
    'School=Transmutation ' +
    'Level=S5,W5 ' +
    'Description="Gives self a 40\' fly Speed for %{lvl} hr"',
  "Owl's Wisdom":
    'School=Transmutation ' +
    'Level=C2,D2,P2,R2,S2,W2 ' +
    'Description=' +
      '"Gives touched +4 Wisdom (save Will Negates) for %{lvl} min" ' +
    'Liquid=Potion',
  "Mass Owl's Wisdom":
    'School=Transmutation ' +
    'Level=C6,D6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl} targets in a 15\' radius gain +4 Wisdom (save Will negates) for %{lvl} min"',

  'Pass Without Trace':
    'School=Transmutation ' +
    'Level=Assassin2,D1,R1 ' +
    'Description=' +
      '"Causes%{lvl>1?\' \'+lvl:\'\'} touched to leave no tracks or scent (save Will negates) for %{lvl} hr" ' +
    'Liquid=Potion',
  'Passwall':
    'School=Transmutation ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"Creates a 5\'x8\'x%{((lvl-9)>?0)//3*5+10}\' passage through wood, stone, and plaster for %{lvl} hr"',
  'Permanency':
    // 'School=Universal ' +
    'Level=S5,W5 ' +
    'Description="Makes certain spells permanent, at a cost of 500-4,000 XP"',
  'Permanent Image':
    'School="Illusion (Figment)" ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a %{20+lvl*10} cubic foot movable image with sound, smell, and thermal effects (save Will upon interaction disbelieves)"',
  'Persistent Image':
    'School="Illusion (Figment)" ' +
    'Level=B5,S5,W5 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a %{(lvl+4)*10} cubic foot movable, scripted image with sound, smell, and thermal effects (save Will upon interaction disbelieves) for %{lvl} min"',
  'Phantasmal Killer':
    'School="Illusion (Phantasm) [Fear,Mind-Affecting]" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Uses the fears of the living target to create a creature (save Will upon interaction disbelieves) whose touch kills the target (save Fortitude inflicts 3d6 HP)"',
  'Phantom Steed':
    'School="Conjuration (Creation)" ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Creates a mount with %{lvl+7} hit points, Armor Class 18, and %{lvl*20<?240}\' Speed that only the target can ride, along with up to %{lvl*10} lbs of cargo, for %{lvl} hr%{lvl>7?\'; the mount can ride over sandy, muddy, and swampy ground at full Speed\':\'\'}%{lvl>11?\', \':lvl>9?\' and \':\'\'}%{lvl>9?\'use <i>Water Walk</i> effects at will\':\'\'}%{lvl>13?\',\':lvl>11?\', and \':\'\'}%{lvl>11?\'use <i>Air Walk</i> effects for 1 rd at will\':\'\'}%{lvl>13?\', and fly at full Speed\':\'\'}"',
  'Phantom Trap':
    'School="Illusion (Glamer)" ' +
    'Level=S2,W2 ' +
    'Description="Makes the touched object appear trapped"',
  'Phase Door':
    'School="Conjuration (Creation)" ' +
    'Level=Travel8,S7,W7 ' +
    'Description=' +
      '"Allows self and specified creatures to pass through a 5\'x8\'x%{lvl//3*5+10}\' section of wood, stone, and plaster a total of %{lvl//2} times"',
  'Planar Ally':
    'School="Conjuration (Calling)" ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=C6 ' +
    'Description=' +
      '"Allows negotiating the purchase of a service from 1-2 extraplanar creatures with a total of up to 12 HD"',
  'Greater Planar Ally':
    'School="Conjuration (Calling)" ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=C8 ' +
    'Description=' +
      '"Allows negotiating the purchase of a service from 1-3 extraplanar creatures with a total of up to 18 HD"',
  'Lesser Planar Ally':
    'School="Conjuration (Calling)" ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=C4 ' +
    'Description=' +
      '"Allows negotiating the purchase of a service from an extraplanar creature with up to 6 HD"',
  'Planar Binding':
    'School="Conjuration (Calling)" ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=S6,W6 ' +
    'Description=' +
      '"Traps 1-3 extraplanar creatures with up to 12 HD total in a <i>Magic Circle</i> (save Will negates) until they perform a task (opposed Charisma allows refusal), or escape via SR, dimensional travel, or a DC %{casterLevel//2+charismaModifier+15} Charisma check"',
  'Greater Planar Binding':
    'School="Conjuration (Calling)" ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=S8,W8 ' +
    'Description=' +
      '"Traps 1-3 extraplanar creatures with up to 18 HD total in a <i>Magic Circle</i> (save Will negates) until they perform a task (opposed Charisma allows refusal), or escape via SR, dimensional travel, or a DC %{casterLevel//2+charismaModifier+15} Charisma check"',
  'Lesser Planar Binding':
    'School="Conjuration (Calling)" ' + // NOTE: one of [Air,Chaotic,Earth,Evil,Fire,Good,Lawful,Water]
    'Level=S5,W5 ' +
    'Description=' +
      '"Traps an extraplanar creature with up to 6 HD in a <i>Magic Circle</i> (save Will negates) until it performs a task (opposed Charisma allows refusal), or escapes via SR, dimensional travel, or a DC %{casterLevel//2+charismaModifier+15} Charisma check"',
  'Plane Shift':
    'School="Conjuration (Teleportation)" ' +
    'Level=C5,S7,W7 ' +
    'Description=' +
      '"Transports touched (save Will negates) or 8 willing persons joined in a circle to another plane"',
  'Plant Growth':
    'School=Transmutation ' +
    'Level=D3,Plant3,R3 ' +
    'Description=' +
      '"Causes vegetation in a 100\' radius within %{400+lvl*40}\' to become overgrown, slowing movement to 5\' (10\' for Large creatures), or increases the productivity of plants within 1/2 mile for 1 year"',
  'Poison':
    'School=Necromancy ' +
    'Level=Assassin4,Blackguard4,C4,D3 ' +
    'Description=' +
      '"Touched living creature suffers 1d10 points of temporary Constitution damage immediately and again after 1 min (save Fortitude DC %{10+casterLevel//2+wisdomModifier} negates each)"',
  'Polar Ray':
    'School="Evocation [Cold]" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attack inflicts %{lvl<?25}d6 HP cold"',
  'Polymorph':
    'School=Transmutation ' +
    'Level=Adept4,S4,W4 ' +
    'Description=' +
      '"Transforms the touched willing living creature into a different creature with up to %{lvl<?15} HD for %{lvl} min"',
  'Polymorph Any Object':
    'School=Transmutation ' +
    'Level=Trickery8,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Transforms the target creature or nonmagical object into a different creature or object (save Fortitude negates); the duration depends on the degree of change, from 20 min to permanent"',
  'Power Word Blind':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S7,W7,War7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Blinds a target with up to 200 hit points; the duration is permanent if the target has 50 hit points or fewer, 1d4+1 min for up to 100 hit points, and 1d4+1 rd otherwise"',
  'Power Word Kill':
    'School="Enchantment (Compulsion) [Death,Mind-Affecting]" ' +
    'Level=War9,S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Slays a living target with up to 100 hit points"',
  'Power Word Stun':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S8,W8,War8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Stuns a target with up to 150 hit points; the duration is 4d4 rd if the target has 50 hit points or fewer, 2d4 rd for up to 100 hit points, and 1d4 rd otherwise"',
  'Prayer':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=C3,P3 ' +
    'Description=' +
      '"Gives allies within 40\' +1 attacks, weapon damage, saves, and skill checks, and inflicts -1 of the same on foes, for %{lvl} rd"',
  'Prestidigitation':
    // 'School=Universal ' +
    'Level=B0,S0,W0 ' +
    'Description="R10\' Allows performing minor magic effects for 1 hr"',
  'Prismatic Sphere':
    'School=Abjuration ' +
    'Level=Protection9,Sun9,S9,W9 ' +
    'Description=' +
      '"Creates a 10\' radius sphere lasting %{lvl*10} min that blinds for 2d4x10 min creatures with up to 7 HD who look at it from within 20\', blocks magical and nonmagical ranged attacks, poisons, gasses, petrification, breath weapons, divination, mental attacks, spells, objects, and effects, and inflicts on creatures other than self who pass through all of these effects: 20 HP fire (save Reflex half); 40 HP acid (save Reflex half); 80 HP electricity (save Reflex half); slain by poison (save Fortitude inflicts 1d6 points of Constitution damage); turned to stone (save Fortitude negates); insanity (save Will negates); sent to another plane (save Will negates)"',
  'Prismatic Spray':
    'School=Evocation ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"60\' cone blinds creatures with up to 8 HD for 2d4 rd and randomly inflicts on each creature one of: 20 HP fire (save Reflex half); 40 HP acid (save Reflex half); 80 HP electricity (save Reflex Half); slain by poison (save Fortitude inflicts 1d4 points of Constitution damage); turned to stone (save Fortitude negates); insanity (save Will negates); sent to another plane (save Will negates); 2 of the preceding effects"',
  'Prismatic Wall':
    'School=Abjuration ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a %{lvl*4}\'x%{lvl*2}\' wall lasting %{lvl*10} min that blinds for 2d4 rd creatures with up to 7 HD who look at it from within 20\', blocks magical and nonmagical ranged attacks, poisons, gasses, petrification, breath weapons, divination, mental attacks, spells, objects, and effects, and inflicts on creatures other than self who pass through all of these effects: 20 HP fire (save Reflex half); 40 HP acid (save Reflex half); 80 HP electricity (save Reflex half); slain by poison (save Fortitude inflicts 1d6 points of Constitution damage); turned to stone (save Fortitude negates); insanity (save Will negates); sent to another plane (save Will negates)"',
  'Produce Flame':
    'School="Evocation [Fire]" ' +
    'Level=D1,Fire2 ' +
    'Description=' +
      '"Creates a torch flame in self hand for %{lvl} min; it can be used repeatedly for melee touch or R120\' ranged touch attacks that inflict 1d6+%{lvl<?5} HP fire, reducing the remaining duration by 1 min each time"',
  'Programmed Image':
    'School="Illusion (Figment)" ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a %{(lvl+4)*10} cubic foot movable image with sound, smell, and thermal effects (save Will upon interaction disbelieves) that appears when triggered for %{lvl} rd"',
  'Project Image':
    'School="Illusion (Shadow)" ' +
    'Level=B6,S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Allows self to see, hear, and cast spells through an intangible duplicate (save Will upon interaction disbelieves) for %{lvl} rd; a break in line of effect to the duplicate ends the spell"',
  'Protection From Arrows':
    'School=Abjuration ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"Gives touched DR 10/magic vs. ranged weapons (save Will negates) for %{lvl} hr or until %{lvl*10<?100} HP have been negated" ' +
    'Liquid=Potion',
  'Protection From Chaos':
    'School="Abjuration [Lawful]" ' +
    'Level=Adept1,C1,Law1,P1,S1,W1 ' +
    'Description=' +
      '"Wards the touched creature from attacks from chaotic creatures, mental control, and summoned creatures (save Will negates): gives a +2 deflection bonus to Armor Class and +2 saves vs. chaotic creatures, suppresses mental control, prevents possession, and bars contact by nonlawful summoned creatures for %{lvl} min" ' +
    'Liquid=Potion',
  'Protection From Energy':
    'School=Abjuration ' +
    'Level=Blackguard3,C3,D3,Luck3,Protection3,R2,S3,W3 ' +
    'Description=' +
      '"Gives touched immunity to a choice of acid, cold, electricity, fire, or sonic (save Fortitude negates) for %{lvl*10} min or until %{lvl*12<?120} HP have been negated" ' +
    'Liquid=Potion',
  'Protection From Evil':
    'School="Abjuration [Good]" ' +
    'Level=Adept1,C1,Good1,P1,S1,W1 ' +
    'Description=' +
      '"Wards the touched creature from attacks from evil creatures, mental control, and summoned creatures (save Will negates): gives a +2 deflection bonus to Armor Class and +2 saves vs. evil creatures, suppresses mental control, prevents possession, and bars contact by nongood summoned creatures for %{lvl} min" ' +
    'Liquid=Potion',
  'Protection From Good':
    'School="Abjuration [Evil]" ' +
    'Level=Adept1,C1,Evil1,S1,W1 ' +
    'Description=' +
      '"Wards the touched creature from attacks from good creatures, mental control, and summoned creatures (save Will negates): gives a +2 deflection bonus to Armor Class and +2 saves vs. good creatures, suppresses mental control, prevents possession, and bars contact by nonevil summoned creatures for %{lvl} min" ' +
    'Liquid=Potion',
  'Protection From Law':
    'School="Abjuration [Chaotic]" ' +
    'Level=Adept1,C1,Chaos1,S1,W1 ' +
    'Description=' +
      '"Wards the touched creature from attacks from lawful creatures, mental control, and summoned creatures (save Will negates): gives a +2 deflection bonus to Armor Class and +2 saves vs. lawful creatures, suppresses mental control, prevents possession, and bars contact by nonchaotic summoned creatures for %{lvl} min" ' +
    'Liquid=Potion',
  'Protection From Spells':
    'School=Abjuration ' +
    'Level=Magic8,S8,W8 ' +
    'Description=' +
      '"Gives touched +8 saves vs. spells and spell-like abilities (save Will negates) for %{lvl*10} min"',
  'Prying Eyes':
    'School=Divination ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"Creates 1d4+%{lvl} floating eyes (Armor Class 18, 1 hit point, +16 Hide, +%{lvl<?15} Spot, 30\' fly Speed) that scout up to 1 mile and return to show observations within %{lvl} hr"',
  'Greater Prying Eyes':
    'School=Divination ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"Creates 1d4+%{lvl} floating eyes (Armor Class 18, 1 hit point, +16 Hide, +%{lvl<?25} Spot, 30\' fly Speed) with 120\' True Seeing that scout up to 1 mile and return to show observations within %{lvl} hr"',
  'Purify Food And Drink':
    'School=Transmutation ' +
    'Level=Adept0,C0,D0 ' +
    'Description=' +
      '"R10\' Makes %{lvl} cubic %{lvl>1?\'feet\':\'foot\'} of food and water safe to consume (save Will negates)"',
  'Pyrotechnics':
    'School=Transmutation ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Causes the target fire to shoot fireworks, blinding creatures within 120\' for 1d4+1 rd (save Will negates), or to emit a 20\' radius of choking smoke for %{lvl} rd, inflicting -4 Strength and Dexterity for 1d4+1 rd (save Fortitude negates); the spell extinguishes up to a 20\' cube of a nonmagical target fire and inflicts %{lvl} HP on a targeted fire creature"',

  'Quench':
    'School=Transmutation ' +
    'Level=D3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Extinguishes nonmagical fires, dispels magic fires with a successful caster level check (+15 maximum), and inflicts %{lvl<?15}d6 HP on fire creatures in a %{lvl*20} cubic foot area, or suppresses fire-based effects of a non-artifact magic item for 1d4 hr (save Will negates)"',

  'Rage':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=B2,S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Gives %{lvl>6?lvl//3+\\" willing living targets in a 15\' radius\\":\'the willing target\'} +2 Strength, +2 Constitution, +1 Will, and -2 Armor Class for concentration + %{lvl} rd" ' +
    'Liquid=Potion',
  'Rainbow Pattern':
    'School="Illusion (Pattern) [Mind-Affecting]" ' +
    'Level=B4,S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Fascinates 24 HD of creatures in a 20\' radius (save Will negates), working upward from those with the fewest HD, for concentration + %{lvl} rd; can move the effect 30\' as a free action, and affected creatures will follow it, gaining another save if the move leads them into danger"',
  'Raise Dead':
    'School="Conjuration (Healing)" ' +
    'Level=Adept5,C5 ' +
    'Description=' +
      '"Restores a willing soul, dead up to %{lvl} days, to its touched corpse; the target regains 1 hit point per HD, regains 1 point of each ability score taken to 0 before death, becomes cured of nonmagical poison and disease, irreversibly loses a level (level 1 targets instead irreversibly lose 2 Constitution), and has a 50% chance of losing each prepared spell or unused spell slot"',
  'Ray Of Enfeeblement':
    'School=Necromancy ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attack reduces Strength by 1d6+%{lvl//2<?5} (save Fortitude half; will not lower Strength below 1) for %{lvl} min"',
  'Ray Of Exhaustion':
    'School=Necromancy ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Ranged touch attack inflicts exhaustion (save Fortitude inflicts fatigued) for %{lvl} min"',
  'Ray Of Frost':
    'School="Evocation [Cold]" ' +
    'Level=S0,W0 ' +
    'Description="R%{25+lvl//2*5}\' Ranged touch attack inflicts 1d3 HP cold"',
  'Read Magic':
    'School=Divination ' +
    'Level=Adept0,B0,C0,D0,P1,R1,S0,W0 ' +
    'Description="Allows self to read magical writing and identify <i>Glyphs</i> and <i>Symbols</i> with a successful DC 10 + spell level Spellcraft check for %{lvl*10} min"',
  'Reduce Animal':
    'School=Transmutation ' +
    'Level=D2,R3 ' +
    'Description=' +
      '"Reduces the touched willing animal to half size, giving 1/8 weight, -2 Strength, +2 Dexterity, +1 attacks, and a +1 size bonus to Armor Class, for %{lvl} hr"',
  'Reduce Person':
    'School=Transmutation ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Reduces the target humanoid to half size (save Fortitude negates), giving 1/8 weight, -2 Strength, +2 Dexterity, +1 attacks, and a +1 size bonus to Armor Class, for %{lvl} min" ' +
    'Liquid=Potion',
  'Mass Reduce Person':
    'School=Transmutation ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Reduces %{lvl} target humanoids in a 15\' radius to half size (save Fortitude negates), giving 1/8 weight, -2 Strength, +2 Dexterity, +1 attacks, and a +1 size bonus to Armor Class, for %{lvl} min"',
  'Refuge':
    'School="Conjuration (Teleportation)" ' +
    'Level=C7,S9,W9 ' +
    'Description=' +
      '"Prepares an object so that breaking it and speaking a command word transports the possessor to self home or transports self to the possessor"',
  'Regenerate':
    'School="Conjuration (Healing)" ' +
    'Level=C7,D9,Healing7 ' +
    'Description=' +
      '"Touched living creature regrows missing body parts, regains 4d8+%{lvl<?35} hit points, and recovers from fatigue, exhaustion, and nonlethal damage (save Fortitude negates)"',
  'Reincarnate':
    'School=Transmutation ' +
    'Level=D4 ' +
    'Description=' +
      '"Uses part of a corpse, dead up to 1 week, to restore a willing soul to full health in a generated young adult body of a random species"',
  'Remove Blindness/Deafness':
    'School="Conjuration (Healing)" ' +
    'Level=C3,P3 ' +
    'Description=' +
      '"Heals touched of a choice of blindness or deafness (save Fortitude negates)" ' +
    'Liquid=Potion',
  'Remove Curse':
    'School=Abjuration ' +
    'Level=Adept3,B3,C3,P3,S4,W4 ' +
    'Description="Dispels all curses affecting touched (save Will negates)" ' +
    'Liquid=Potion',
  'Remove Disease':
    'School="Conjuration (Healing)" ' +
    'Level=Adept3,C3,D3,R3 ' +
    'Description="Cures touched of all diseases (save Fortitude negates)" ' +
    'Liquid=Potion',
  'Remove Fear':
    'School=Abjuration ' +
    'Level=B1,C1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Suppresses fear in %{lvl>3?lvl//4+1+\\" targets in a 15\' radius\\":\'the target\'} and gives %{lvl>3?\'them\':\'it\'} +4 vs. fear for 10 min (save Will negates)" ' +
    'Liquid=Potion',
  'Remove Paralysis':
    'School="Conjuration (Healing)" ' +
    'Level=C2,P2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Frees one target from paralysis or the effects of a <i>Slow</i> spell; 2, 3, or 4 targets instead get an extra save at +4, +2, or +2 (save Will negates)" ' +
    'Liquid=Potion',
  'Repel Metal Or Stone':
    'School="Abjuration [Earth]" ' +
    'Level=D8 ' +
    'Description=' +
      '"60\' line pushes away unanchored metal and stone objects weighing up to 500 lb 40\' per rd, and bends or breaks fixed objects up to 3\\" in diameter, for %{lvl} rd"',
  'Repel Vermin':
    'School=Abjuration ' +
    'Level=B4,C4,D4,R3 ' +
    'Description=' +
      '"10\' radius bars vermin (save Will for vermin with at least %{(lvl+2)//3} HD allows entry but inflicts 2d6 HP) for %{lvl*10} min"',
  'Repel Wood':
    'School=Transmutation ' +
    'Level=D6,Plant6 ' +
    'Description="60\' line pushes away unanchored wooden objects 40\' per rd, and splinters fixed objects up to 3\\" in diameter, for %{lvl} min"',
  'Repulsion':
    'School=Abjuration ' +
    'Level=C7,Protection7,S6,W6 ' +
    'Description=' +
      '"Radius of up to %{lvl*10}\' bars creatures and prevents those within it from approaching (save Will negates) for %{lvl} rd"',
  'Resilient Sphere':
    'School="Evocation [Force]" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates an impassible and immobile %{lvl}\'-diameter sphere that surrounds the target (save Reflex negates) for %{lvl} min"',
  'Resist Energy':
    'School=Abjuration ' +
    'Level=Adept2,C2,D2,Fire3,P2,R1,S2,W2 ' +
    'Description=' +
      '"Gives touched resistance %{lvl>10?30:lvl>6?20:10} to a choice of acid, cold, electricity, fire, or sonic (save Fortitude negates) for %{lvl*10} min" ' +
    'Liquid=Potion',
  'Resistance':
    'School=Abjuration ' +
    'Level=B0,C0,D0,P1,S0,W0 ' +
    'Description="Gives touched +1 saves (save Will negates) for 1 min"',
  'Restoration':
    'School="Conjuration (Healing)" ' +
    'Level=Adept4,C4,P4 ' +
    'Description=' +
      '"Dispels magical harm affecting an ability score of touched, cures all temporary ability damage, restores 1 drained ability, removes fatigue or exhaustion, removes temporary negative levels, and restores 1 drained level suffered within the past %{lvl} days with the minimum necessary XP (save Will negates)"',
  'Greater Restoration':
    'School="Conjuration (Healing)" ' +
    'Level=C7 ' +
    'Description=' +
      '"Dispels magical harm affecting the ability scores of touched, cures all temporary ability damage, restores all drained abilities, removes fatigue or exhaustion, removes temporary negative levels, restores all levels drained within the past %{lvl} weeks, and removes insanity, confusion, and similar mental effects (save Will negates)"',
  'Lesser Restoration':
    'School="Conjuration (Healing)" ' +
    'Level=C2,D2,P1 ' +
    'Description=' +
      '"Dispels magical harm affecting an ability score of touched or cures 1d4 temporary ability damage, removes fatigue, and reduces exhaustion (save Will negates)" ' +
    'Liquid=Potion',
  'Resurrection':
    'School="Conjuration (Healing)" ' +
    'Level=C7 ' +
    'Description=' +
      '"Fully restores a target willing soul, dead up to %{lvl*10} years, using a piece of its corpse; the target irreversibly loses a level (level 1 targets instead irreversibly lose 2 Constitution)"',
  'Reverse Gravity':
    'School=Transmutation ' +
    'Level=D8,S7,W7 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes objects in a %{lvl//2*10} cubic foot area to fall upward for %{lvl} rd"',
  'Righteous Might':
    'School=Transmutation ' +
    'Level=C5,Strength5 ' +
    'Description=' +
      '"Causes self and equipment to double in size, gaining a size category, +4 Strength, +2 Constitution, a +2 enhancement bonus to natural armor, and x8 weight, and gives DR %{lvl>14?9:lvl>11?6:3}/evil or DR %{lvl>14?9:lvl>11?6:3}/good, for %{lvl} rd"',
  'Rope Trick':
    'School=Transmutation ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"Causes a 5\'-30\' rope to stretch upward, leading to an extradimensional space with room for 8 creatures, for %{lvl} hr"',
  'Rusting Grasp':
    'School=Transmutation ' +
    'Level=D4 ' +
    'Description=' +
      '"Melee touch attack destroys a non-magical iron object of up to a 3\' radius, reduces the Armor Class bonus of a set of armor by 1d6, or inflicts 3d6+%{lvl<?15} HP on a ferrous creature, once per rd for %{lvl} rd"',

  'Sanctuary':
    'School=Abjuration ' +
    'Level=C1,Protection1 ' +
    'Description=' +
      '"Prevents foes from attacking touched (save Will negates) for %{lvl} rd; target attacking ends the spell" ' +
    'Liquid=Potion',
  'Scare':
    'School="Necromancy [Fear,Mind-Affecting]" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes %{lvl>5?lvl//3+\\" living targets in a 15\' radius\\":\'a target\'} with up to 6 HD to become frightened and flee for %{lvl} rd (save Will inflicts shaken for 1 rd)"',
  'Scintillating Pattern':
    'School="Illusion (Pattern) [Mind-Affecting]" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a moving pattern of colors for concentration + 2 rd that inflicts a sequence of effects on %{lvl<?20} HD of creatures in a 20\' radius, working upward from those with the fewest HD: unconscious for 1d4 rd on creatures with up to 6 HD; stunned for 1d4 rd on creatures with up to 12 HD; confused for 1d4 rd"',
  'Scorching Ray':
    'School="Evocation [Fire]" ' +
    'Level=Adept2,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' %{lvl>6?(lvl+1)//4<?3+\' ranged\':\'Ranged\'} touch attack%{lvl>6?\\"s in a 15\' radius each inflict\\":\' inflicts\'} 4d6 HP fire"',
  'Screen':
    'School="Illusion (Glamer)" ' +
    'Level=Trickery7,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Illusion hides %{lvl*30} cubic feet from vision and scrying (save Will if interacted with disbelieves) for 24 hr"',
  'Scrying':
    'School="Divination (Scrying)" ' +
    'Level=B3,C5,D4,S4,W4 ' +
    'Description=' +
      '"Allows self to see and hear a 10\' radius around the target (save Will, modified by familiarity and connection with the target, negates for 24 hr) for %{lvl} min"',
  'Greater Scrying':
    'School="Divination (Scrying)" ' +
    'Level=B6,C7,D7,S7,W7 ' +
    'Description=' +
      '"Allows self to see, hear, and cast detection and communication spells in a 10\' radius around the target (save Will, modified by familiarity and connection with the target, negates for 24 hr) for %{lvl} hr"',
  'Sculpt Sound':
    'School=Transmutation ' +
    'Level=B3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Changes the sounds of %{lvl} targets in a 15\' radius (save Will negates) for %{lvl} hr"',
  'Searing Light':
    'School=Evocation ' +
    'Level=C3,Sun3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Ranged touch attack inflicts %{lvl//2<?5}d8 HP (or %{lvl<?10}d6 HP for undead, %{lvl<?10}d8 HP for vulnerable undead, and %{lvl//2<?5}d6 HP for a construct or object)"',
  'Secret Chest':
    'School="Conjuration (Summoning)" ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"Allows using a miniature replica of a well-crafted chest to teleport it and up to %{lvl} cubic feet of contents to and from the ethereal plane at will for 60 days"',
  'Secret Page':
    'School=Transmutation ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Permanently alters the text on a touched page so that a password is required to read the original"',
  'Secure Shelter':
    'School="Conjuration (Creation)" ' +
    'Level=B4,S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates a 20\'x20\' cottage, strong as a stone building, with secured entrances protected by <i>Arcane Lock</i> and <i>Alarm</i>, resistance to fire, immunity to normal missiles, and an unseen servant that can perform tasks, for %{lvl*2} hr"',
  'See Invisibility':
    'School=Divination ' +
    'Level=Adept2,B3,S2,W2 ' +
    'Description=' +
      '"Allows self to see invisible and ethereal creatures and objects for %{lvl*10} min"',
  'Seeming':
    'School="Illusion (Glamer)" ' +
    'Level=B5,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Changes the appearance of %{lvl//2} targets in a 15\' radius (save Will negates; save Will by others upon interaction disbelieves) and gives them +10 Disguise for 12 hr"',
  'Sending':
    'School=Evocation ' +
    'Level=C4,S5,W5 ' +
    'Description=' +
      '"Allows self to exchange 25-word messages with a familiar target"',
  'Sepia Snake Sigil':
    'School="Conjuration (Creation) [Force]" ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Traps the target text so that reading it puts the reader into suspended animation (save Reflex negates) for 1d4+%{lvl} days"',
  'Sequester':
    'School=Abjuration ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Makes the touched object (save Will negates) or willing creature invisible, unscryable, and comatose for %{lvl} days"',
  'Shades':
    'School="Illusion (Shadow)" ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"Mimics a creation or summoning conjuration spell of up to 8th level (save Will reduces the mimicked spell\'s effects by 20%); mimicked spells are subject to SR and have a save DC as a 9th-level spell, and creatures summoned by a mimicked spell have 20% of their normal hit points"',
  'Shadow Conjuration':
    'School="Illusion (Shadow)" ' +
    'Level=B4,S4,W4 ' +
    'Description=' +
      '"Mimics a creation or summoning conjuration spell of up to 3rd level (save Will reduces the mimicked spell\'s effects by 80%); mimicked spells are subject to SR and have a save DC as a 4th-level spell, and creatures summoned by a mimicked spell have 20% of their normal hit points"',
  'Greater Shadow Conjuration':
    'School="Illusion (Shadow)" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Mimics a creation or summoning conjuration spell of up to 6th level (save Will reduces the mimicked spell\'s effects by 40%); mimicked spells are subject to SR and have a save DC as a 7th-level spell, and creatures summoned by a mimicked spell have 20% of their normal hit points"',
  'Shadow Evocation':
    'School="Illusion (Shadow)" ' +
    'Level=B5,S5,W5 ' +
    'Description=' +
      '"Mimics an evocation spell of up to 4th level (save Will reduces the mimicked spell\'s effects by 80%); mimicked spells are subject to SR and have a save DC as a 5th-level spell"',
  'Greater Shadow Evocation':
    'School="Illusion (Shadow)" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"Mimics an evocation spell of up to 7th level (save Will reduces the mimicked spell\'s effects by 40%); mimicked spells are subject to SR and have a save DC as an 8th-level spell"',
  'Shadow Walk':
    'School="Illusion (Shadow)" ' +
    'Level=B5,S6,W6 ' +
    'Description=' +
      '"Allows self and %{lvl} touched to travel via the Plane of Shadow at 50 MPH (save Will negates) for %{lvl} hr"',
  'Shambler':
    'School="Conjuration (Creation)" ' +
    'Level=D9,Plant9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates in a 15\' radius 1d4+2 11 HD shambling mounds that fight for 7 days or guard for 7 months"',
  'Shapechange':
    'School=Transmutation ' +
    'Level=Animal9,D9,S9,W9 ' +
    'Description=' +
      '"Allows self to transform into a nonunique creature of any size with up to %{lvl<?25} HD once per rd for %{lvl*10} min"',
  'Shatter':
    'School="Evocation [Sonic]" ' +
    'Level=B2,Blackguard2,C2,Chaos2,Destruction2,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Shatters breakables weighing up to %{lvl} lb in a 5\' radius (save Will negates), or inflicts %{lvl<?10}d6 HP sonic on a target object weighing up to %{lvl*10} lb (save Fortitude half)"',
  'Shield':
    'School="Abjuration [Force]" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"Creates a disk that gives self a +4 shield bonus to Armor Class and immunity to <i>Magic Missile</i> for %{lvl} min"',
  'Shield Of Faith':
    'School=Abjuration ' +
    'Level=C1 ' +
    'Description=' +
      '"Gives touched a +%{lvl//6+2<?5} deflection bonus to Armor Class (save Will negates) for %{lvl} min" ' +
    'Liquid=Potion',
  'Shield Of Law':
    'School="Abjuration [Lawful]" ' +
    'Level=C8,Law8 ' +
    'Description=' +
      '"%{lvl} creatures within 20\' slow successful chaotic attackers (save Will negates), gain a +4 deflection bonus to Armor Class, +4 saves, and SR 25 vs. chaotic spells and casters, and suppress mental control, for %{lvl} rd"',
  'Shield Other':
    'School=Abjuration ' +
    'Level=C2,P2,Protection2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Gives the target a +1 deflection bonus to Armor Class and +1 saves, and transfers half of any HP damage suffered by the target to self, (save Will negates) for %{lvl} hr"',
  'Shillelagh':
    'School=Transmutation ' +
    'Level=D1 ' +
    'Description=' +
      '"Touched small, medium, or large staff gains +1 attacks and inflicts 1d8%{strengthModifier>-2?\'+\':\'\'}%{strengthModifier+1} HP, 2d6%{strengthModifier>-2?\'+\':\'\'}%{strengthModifier+1} HP, or 3d6%{strengthModifier>-2?\'+\':\'\'}%{strengthModifier+1} HP (save Will negates) when wielded by self for %{lvl} min" ' +
    'Liquid=Oil',
  'Shocking Grasp':
    'School="Evocation [Electricity]" ' +
    'Level=S1,W1 ' +
    'Description=' +
      '"Melee touch attack (+3 vs. metal) inflicts %{lvl<?5}d6 HP electricity"',
  'Shout':
    'School="Evocation [Sonic]" ' +
    'Level=B4,S4,W4 ' +
    'Description=' +
      '"30\' cone inflicts 5d6 HP sonic (or %{lvl<?15}d6 HP sonic to crystalline creatures and objects) and deafened for 2d6 rd (save Fortitude half HP only; save Reflex negates damage to held objects)"',
  'Greater Shout':
    'School="Evocation [Sonic]" ' +
    'Level=B6,S8,W8 ' +
    'Description=' +
      '"60\' cone inflicts 10d6 HP sonic (or %{lvl<?20}d6 HP sonic to crystalline creatures and objects), deafened for 4d6 rd, and stunned for 1 rd (save Fortitude half HP and half deafness duration only; save Reflex negates damage to held objects)"',
  'Shrink Item':
    'School=Transmutation ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"Reduces the touched %{lvl*2} cubic foot object to 1/16 its size, optionally transforming it into a piece of cloth, (save Will negates) for %{lvl} days"',
  'Silence':
    'School="Illusion (Glamer)" ' +
    'Level=B2,C2 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Eliminates sound in a 20\' radius (save Will for a targeted creature negates) for %{lvl} min"',
  'Silent Image':
    'School="Illusion (Figment)" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a %{(lvl+4)*10} cubic foot movable image (save Will upon interaction disbelieves) for concentration"',
  'Simulacrum':
    'School="Illusion (Shadow)" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Creates a permanent obedient double of a creature with half of the original\'s hit points and levels; suspicious creatures can detect the copy with a successful Spot vs. Disguise or a successful DC 20 Sense Motive"',
  'Slay Living':
    'School="Necromancy [Death]" ' +
    'Level=C5,Death5 ' +
    'Description=' +
      '"Melee touch attack kills the living target (save Fortitude inflicts 3d6+%{lvl} HP)"',
  'Sleep':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=Adept1,Assassin1,B1,S1,W1 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Puts 4 HD of living creatures in a 10\' radius to sleep (save Will negates), moving upward from those with the lowest HD, for %{lvl} min; shaking or wounding wakens an affected creature, but noise does not"',
  'Sleet Storm':
    'School="Conjuration (Creation) [Cold]" ' +
    'Level=D3,S3,W3 ' +
    'Description=' +
      '"R%{400+lvl*40}\' 40\' radius, 20\' high cylinder blocks sight, extinguishes small fires, and requires a DC 10 Balance check to move at half Speed (failure by 5 or more causes a fall) for %{lvl} rd"',
  'Slow':
    'School=Transmutation ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes %{lvl} creatures in a 15\' radius to take no more than one action per turn, suffer -1 Armor Class, attacks, and Reflex saves, and slow to half Speed (save Will negates) for %{lvl} rd"',
  'Snare':
    'School=Transmutation ' +
    'Level=D3,R2 ' +
    'Description=' +
      '"Makes the touched vine, thong, or rope into a trap until triggered, inflicting 1d6 HP while lifting the creature; a DC 23 Search check notices the trap, and a DC 23 Escape Artist or Strength check escapes from it"',
  'Soften Earth And Stone':
    'School="Transmutation [Earth]" ' +
    'Level=D2,Earth2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Makes %{lvl*10} square feet of wet earth into mud that traps creatures for 1d2 rd (save Reflex allows movement at half Speed), dry earth into sand that slows movement by half, or natural stone into clay"',
  'Solid Fog':
    'School="Conjuration (Creation)" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 20\' radius, 20\' high cylinder of fog that obscures vision, giving a 20% miss chance on attacks within 5\' and a 50% miss chance on more distant attacks, slows movement to 5\', prevents ranged attacks, and inflicts -2 melee attacks and damage for %{lvl} min"',
  'Song Of Discord':
    'School="Enchantment (Compulsion) [Mind-Affecting,Sonic]" ' +
    'Level=B5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes creatures in a 20\' radius to have a 50% chance each rd of attacking the nearest creature (save Will negates) for %{lvl} rd"',
  'Soul Bind':
    'School=Necromancy ' +
    'Level=C9,S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Imprisons the soul from a corpse dead up to %{lvl} rd in a black sapphire (save Will negates), preventing resurrection"',
  'Sound Burst':
    'School="Evocation [Sonic]" ' +
    'Level=B2,C2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' 10\' radius inflicts 1d8 HP sonic and stunned for 1 rd (save Fortitude HP only)"',
  'Speak With Animals':
    'School=Divination ' +
    'Level=B3,D1,R1 ' +
    'Description="Allows self to converse with animals for %{lvl} min"',
  'Speak With Dead':
    'School="Necromancy [Language-Dependent]" ' +
    'Level=C3 ' +
    'Description=' +
      '"R10\' Causes the target corpse to answer %{lvl>3?lvl//2+\' questions\':\'a question\'} asked within %{lvl} min (save Will for creatures with a different alignment negates; corpses who have been targeted by <i>Speak With Dead</i> within the past week are immune)"',
  'Speak With Plants':
    'School=Divination ' +
    'Level=B4,D3,R2 ' +
    'Description=' +
      '"Allows self to converse with plants and plant creatures for %{lvl} min"',
  'Spectral Hand':
    'School=Necromancy ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates an incorporeal hand (1d4 hit points temporarily taken from self; Armor Class %{22+(intelligenceModifier>?0)}; improved evasion) that can make +2 melee touch attacks to deliver touch spells of up to 4th level for %{lvl} min"',
  'Spell Immunity':
    'School=Abjuration ' +
    'Level=C4,Protection4,Strength4 ' +
    'Description=' +
      '"Gives touched immunity to %{lvl>7?lvl//4+\' spells\':\'a spell\'} of up to 4th level that %{lvl>7?\'are\':\'is\'} subject to spell resistance (save Will negates) for %{lvl*10} min; a target can benefit from only one <i>Spell Immunity</i> or <i>Greater Spell Immunity</i> at a time"',
  'Greater Spell Immunity':
    'School=Abjuration ' +
    'Level=C8 ' +
    'Description=' +
      '"Gives touched immunity to %{lvl>7?lvl//4+\' spells\':\'a spell\'} of up to 8th level that %{lvl>7?\'are\':\'is\'} subject to spell resistance (save Will negates) for %{lvl*10} min; a target can benefit from only one <i>Spell Immunity</i> or <i>Greater Spell Immunity</i> at a time"',
  'Spell Resistance':
    'School=Abjuration ' +
    'Level=C5,Magic5,Protection5 ' +
    'Description="Gives touched SR %{lvl+12} (save Will negates) for %{lvl} min"',
  'Spell Turning':
    'School=Abjuration ' +
    'Level=Luck7,Magic7,S7,W7 ' +
    'Description=' +
      '"Reflects 1d4+6 levels of targeted, non-ranged-touch spells directed at self within %{lvl*10} min onto their caster; spells between casters who are both warded by <i>Spell Turning</i> produce one of these effects: 70% dissipate with no effect; 10% affect both casters; 17% disable both casters\' <i>Spell Turning</i> for 1d4 min; 3% send both casters to another plane"',
  'Spellstaff':
    'School=Transmutation ' +
    'Level=D6 ' +
    'Description=' +
      '"Stores a spell in a wooden quarterstaff (save Will negates) that can be used later to cast it; only one casting of <i>Spellstaff</i> can be active at a time"',
  'Spider Climb':
    'School=Transmutation ' +
    'Level=Assassin2,D2,S2,W2 ' +
    'Description=' +
      '"Gives touched a 20\' climb Speed and the ability to climb walls and ceilings, (save Will negates) for %{lvl*10} min; the target also retains its Dexterity bonus to Armor Class while climbing" ' +
    'Liquid=Potion',
  'Spike Growth':
    'School=Transmutation ' +
    'Level=D3,R2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes vegetation in a %{lvl*20} square foot area to inflict 1d4 HP piercing for each 5\' of movement, slowing creatures to half Speed for 24 hr (save Reflex HP only; a healing spell or successful Heal check restores full Speed), for %{lvl} hr"',
  'Spike Stones':
    'School="Transmutation [Earth]" ' +
    'Level=D4,Earth4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes stony ground in a %{lvl*20} square foot area to inflict 1d8 HP piercing for each 5\' movement, slowing creatures to half Speed for 24 hr (save Reflex HP only; a healing spell or successful Heal check restores full Speed), for %{lvl} hr"',
  'Spiritual Weapon':
    'School="Evocation [Force]" ' +
    'Level=C2,War2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a force weapon that attacks a designated foe (%{baseAttack+wisdomModifier<0?\'\':\'+\'}%{baseAttack+wisdomModifier} attacks as a spell inflict 1d8+%{lvl//3<?5} HP force and crit as the corresponding physical weapon) for %{lvl} rd; can be redirected between targets as a move action; the first attack on each creature is subject to SR that ends the spell if the attack fails to overcome it%{baseAttack>4?\', and the weapon makes \'+(baseAttack//5+1)+\' attacks with the normal penalties on each subsequent rd\':\'\'}"',
  'Statue':
    'School=Transmutation ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Allows touched to transform into a statue with hardness 8 at will (save Will negates) for %{lvl} hr"',
  'Status':
    'School=Divination ' +
    'Level=C2 ' +
    'Description=' +
      '"Allows monitoring the condition and position of %{lvl>5?lvl//3+\' touched living creatures\':\'a touched living creature\'} (save Will negates) for %{lvl} hr"',
  'Stinking Cloud':
    'School="Conjuration (Creation)" ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a 20\' radius, 20\' high cylinder of fog, lasting %{lvl} rd, that obscures vision, giving a 20% miss chance on attacks within 5\' and a 50% miss chance on more distant attacks, and causes nausea  (save Fortitude negates) that lasts for 1d4+1 rd after exiting, preventing attacks and spellcasting"',
  'Stone Shape':
    'School="Transmutation [Earth]" ' +
    'Level=C3,D3,Earth3,S4,W4 ' +
    'Description="Reshapes %{lvl+10} cubic feet of stone"',
  'Stone Tell':
    'School=Divination ' +
    'Level=D6 ' +
    'Description="Allows self to converse with stone for %{lvl} min"',
  'Stone To Flesh':
    'School=Transmutation ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Restores a petrified creature (save Fortitude DC 15 to survive) or changes a 3\' diameter, 10\' high cylinder of stone into flesh (save Fortitude negates)"',
  'Stoneskin':
    'School=Abjuration ' +
    'Level=Adept4,D5,Earth6,Strength6,S4,W4 ' +
    'Description=' +
      '"Gives touched DR 10/adamantine (save Will negates) for %{lvl*10} min or until %{lvl*10<?150} HP have been negated"',
  'Storm Of Vengeance':
    'School="Conjuration (Summoning)" ' +
    'Level=C9,D9 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a 360\' radius storm that inflicts deafened for 1d4x10 min (save Fortitude negates), then produces rain that inflicts 1d6 HP acid, then generates lightning bolts that inflict 10d6 HP electricity on 6 targets (save Reflex half), then creates hail that inflicts 5d6 HP bludgeoning, then produces violent wind and rain that reduce Speed by 3/4 and obscure vision, giving a 20% miss chance on attacks within 5\' and a 50% miss chance on more distant attacks, for 6 rd; the storm also prevents ranged attacks and disrupts spellcasting (save Concentration negates; add the level of the spell to be cast to the DC)"',
  'Suggestion':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]" ' +
    'Level=B2,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Causes the living target to follow a reasonable suggestion (save Will negates) for up to %{lvl} hr"',
  'Mass Suggestion':
    'School="Enchantment (Compulsion) [Language-Dependent,Mind-Affecting]" ' +
    'Level=B5,S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Causes %{lvl} targets in a 15\' radius to follow a reasonable suggestion (save Will negates) for up to %{lvl} hr"',
  'Summon Instrument':
    'School="Conjuration (Summoning)" ' +
    'Level=B0 ' +
    'Description=' +
      '"Summons a specified musical instrument, small enough to be held and playable only by self, for %{lvl} min"',
  'Summon Monster I':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=B1,Blackguard1,C1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons a 1st-level extraplanar creature that fights foes and obeys orders for %{lvl} rd"',
  'Summon Monster II':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=B2,Blackguard2,C2,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 2nd-level or 1d3 1st-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster III':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=B3,Blackguard3,C3,S3,W3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 3rd-level, 1d3 2nd-level, or 1d4+1 1st-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster IV':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=B4,Blackguard4,C4,S4,W4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 4th-level, 1d3 3rd-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster V':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=B5,C5,S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 5th-level, 1d3 4th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster VI':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=B6,C6,S6,W6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 6th-level, 1d3 5th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster VII':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=C7,S7,W7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 7th-level, 1d3 6th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster VIII':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=C8,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 8th-level, 1d3 7th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Monster IX':
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=C9,Chaos9,Evil9,Good9,Law9,S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 9th-level, 1d3 8th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally I":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D1,R1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons a 1st-level creature that fights foes and obeys orders for %{lvl} rd"',
  "Summon Nature's Ally II":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D2,R2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 2nd-level or 1d3 1st-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally III":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D3,R3 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 3rd-level, 1d3 2nd-level, or 1d4+1 1st-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally IV":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=Animal4,D4,R4 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 4th-level, 1d3 3rd-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally V":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 5th-level, 1d3 4th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally VI":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D6 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 6th-level, 1d3 5th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally VII":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D7 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 7th-level, 1d3 6th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally VIII":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=Animal8,D8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 8th-level, 1d3 7th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  "Summon Nature's Ally IX":
    'School="Conjuration (Summoning)" ' + // Can have elemental and/or alignment descriptors
    'Level=D9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons 1 9th-level, 1d3 8th-level, or 1d4+1 lower-level creatures that fight foes and obey orders for %{lvl} rd"',
  'Summon Swarm':
    'School="Conjuration (Summoning)" ' +
    'Level=B2,D2,S2,W2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Summons a swarm of a choice of bats, rats, or spiders that attacks the nearest creature for concentration + 2 rd"',
  'Sunbeam':
    'School="Evocation [Light]" ' +
    'Level=D7,Sun7 ' +
    'Description=' +
      '"60\' beam of light inflicts blinded and 4d6 HP (double damage to creatures sensitive to sunlight and %{lvl<?20}d6 HP to undead and oozes, destroying undead and oozes with a weakness to bright light) (save Reflex half HP only) once per rd %{lvl//3} times within %{lvl} rd"',
  'Sunburst':
    'School="Evocation [Light]" ' +
    'Level=D8,Sun8,S8,W8 ' +
    'Description=' +
      '"R%{400+lvl*40}\' 80\' radius inflicts blinded and 6d6 HP (double damage to creatures sensitive to sunlight and %{lvl<?25}d6 HP to undead and oozes, destroying undead and oozes with a weakness to bright light) (save Reflex half HP only)"',
  'Symbol Of Death':
    'School="Necromancy [Death]" ' +
    'Level=C8,S8,W8 ' +
    'Description=' +
      '"Creates a rune that slays creatures in a 60\' radius (save Fortitude negates), working outward from the closest creatures, for %{lvl*10} min after it is triggered or until creatures with 150 hit points total have been killed"',
  'Symbol Of Fear':
    'School="Necromancy [Fear,Mind-Affecting]" ' +
    'Level=C6,S6,W6 ' +
    'Description=' +
      '"Creates a rune that panics creatures in a 60\' radius for %{lvl} rd (save Will negates) for %{lvl*10} min after it is triggered"',
  'Symbol Of Insanity':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=C8,S8,W8 ' +
    'Description=' +
      '"Creates a rune that inflicts permanent insanity on creatures in a 60\' radius (save Will negates) for %{lvl*10} min after it is triggered"',
  'Symbol Of Pain':
    'School="Necromancy [Evil]" ' +
    'Level=C5,S5,W5 ' +
    'Description=' +
      '"Creates a rune that causes pain that inflicts -4 attacks and skill and ability checks on creatures in a 60\' radius, lasting for 1 hr after exiting, (save Fortitude negates) for %{lvl*10} min after it is triggered"',
  'Symbol Of Persuasion':
    'School="Enchantment (Charm) [Mind-Affecting]" ' +
    'Level=C6,S6,W6 ' +
    'Description=' +
      '"Creates a rune that charms creatures in a 60\' radius for %{lvl} hrs (save Will negates) for %{lvl*10} min after it is triggered"',
  'Symbol Of Sleep':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=C5,S5,W5 ' +
    'Description=' +
      '"Creates a rune that renders creatures in a 60\' radius with up to 10 HD catatonic for 3d6x10 min (save Will negates) for %{lvl*10} min after it is triggered"',
  'Symbol Of Stunning':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=C7,S7,W7 ' +
    'Description=' +
      '"Creates a rune that stuns creatures in a 60\' radius for 1d6 rd (save Will negates) for %{lvl*10} min after it is triggered"',
  'Symbol Of Weakness':
    'School=Necromancy ' +
    'Level=C7,S7,W7 ' +
    'Description=' +
      '"Creates a rune that inflicts 3d6 points of Strength damage on creatures in a 60\' radius (save Fortitude negates) for %{lvl*10} min after it is triggered"',
  'Sympathetic Vibration':
    'School="Evocation [Sonic]" ' +
    'Level=B6 ' +
    'Description=' +
      '"Inflicts 2d10 HP each rd on the touched structure, bypassing hardness, for up to %{lvl} rd"',
  'Sympathy':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=D9,S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Attracts a specified intelligent creature kind or alignment to a target object or a %{lvl*10} cubic foot area (save Will negates; requires another save 1d6x10 min later) for %{lvl*2} hr"',

  // See N.B. note for Clenched Fist.
  'Telekinesis':
    'School=Transmutation ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Allows self to move an object or creature weighing up to %{lvl*25<?375} lb 20\' per rd for concentration up to %{lvl} rd (save Will negates), to perform a +%{lvl+(\'lvl\'=~\'casterLevels.W\'?intelligenceModifier:charismaModifier)} Bull Rush, Disarm, Grapple, or Trip once per rd for concentration up to %{lvl} rd, or to hurl up to 10\' %{lvl<?15} objects or creatures in a 5\' radius weighing up to %{lvl*25<?375} lbs total (save Will negates)"',
  'Telekinetic Sphere':
    'School="Evocation [Force]" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates an impassible %{lvl}\'-diameter sphere that surrounds the target (save Reflex negates) and reduces the weight of objects within to 1/16 of their normal weights for %{lvl} min; while within %{lvl*10+100}\', it can be moved telekinetically 30\' as a standard action"',
  'Telepathic Bond':
    'School=Divination ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Allows self and/or %{lvl//3} willing targets in a 15\' radius with at least 3 Intelligence to share thoughts for %{lvl*10} min"',
  'Teleport':
    'School="Conjuration (Teleportation)" ' +
    'Level=Travel5,S5,W5 ' +
    'Description=' +
      '"Transports self, touched objects (save Will negates), and %{lvl//3} Medium or smaller touched willing creatures (larger creatures reduce the number that can accompany by half for each size category) up to %{lvl*100} miles; greater familiarity with the destination improves accuracy"',
  'Greater Teleport':
    'School="Conjuration (Teleportation)" ' +
    'Level=Travel7,S7,W7 ' +
    'Description=' +
      '"Transports self, touched objects (save Will negates), and %{lvl//3} Medium or smaller touched willing creatures (larger creatures reduce the number that can accompany by half for each size category) any distance with no chance of error"',
  'Teleport Object':
    'School="Conjuration (Teleportation)" ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Transports a touched object (save Will negates) up to %{lvl*100} miles or to the ethereal plane; greater familiarity with the destination improves accuracy"',
  'Teleportation Circle':
    'School="Conjuration (Teleportation)" ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"5\' radius transports creatures to a specified destination with no chance of error for %{lvl*10} min"',
  'Temporal Stasis':
    'School=Transmutation ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"Melee touch attack places the target into a permanent stasis that makes it invulnerable (save Fortitude negates)"',
  'Time Stop':
    'School=Transmutation ' +
    'Level=Trickery9,S9,W9 ' +
    'Description=' +
      '"Allows taking 1d4+1 turns while no time passes for others; cannot attack or cast spells on other creatures or remove or harm their possessions during the spell"',
  'Tiny Hut':
    'School="Evocation [Force]" ' +
    'Level=B3,S3,W3 ' +
    'Description=' +
      '"Creates a 20\'-radius sphere, opaque from the outside, that provides shelter for 10 Medium creatures, resisting heat, cold, and weather, for %{lvl*2} hr"',
  'Tongues':
    'School=Divination ' +
    'Level=Adept3,B2,C4,S3,W3 ' +
    'Description=' +
      '"Allows touched to speak and understand any language (save Will negates) for %{lvl*10} min" ' +
    'Liquid=Potion',
  'Touch Of Fatigue':
    'School=Necromancy ' +
    'Level=Adept0,S0,W0 ' +
    'Description=' +
      '"Melee touch attack inflicts fatigue (save Fortitude negates) for %{lvl} rd"',
  'Touch Of Idiocy':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=S2,W2 ' +
    'Description=' +
      '"Melee touch attack inflicts on the living target 1d6 points of Intelligence, Wisdom, and Charisma damage for %{lvl*10} min"',
  'Transformation':
    'School=Transmutation ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"Gives self +4 Strength, +4 Dexterity, +4 Constitution, a +4 natural armor bonus, +5 Fortitude, simple and martial weapon proficiency, and a +%{lvl} BAB, but prevents the casting of spells, for %{lvl} rd"',
  'Transmute Metal To Wood':
    'School=Transmutation ' +
    'Level=D7 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Converts metal in a 40\' radius to wood; this inflicts -2 Armor Class on metal armor, reduced by an additional -1 any time the armor is struck by a natural roll of 19 or 20, and metal weapons suffer -2 attacks and damage and break on a natural roll of 1 or 2 when used to attack; magic items have SR 20 + caster level vs. this spell"',
  'Transmute Mud To Rock':
    'School="Transmutation [Earth]" ' +
    'Level=D5,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Coverts %{lvl*20} cubic feet of mud or quicksand to rock, trapping creatures within (save Reflex negates)"',
  'Transmute Rock To Mud':
    'School="Transmutation [Earth]" ' +
    'Level=D5,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Converts %{lvl*20} cubic feet of unworked rock to mud, reducing the speed of creatures standing on it to 5\' and inflicting -2 attacks and Armor Class"',
  'Transport Via Plants':
    'School="Conjuration (Teleportation)" ' +
    'Level=D6 ' +
    'Description=' +
      '"Allows self and %{lvl//3} Medium or smaller touched willing creatures (larger creatures reduce the number that can accompany by half for each size category) to use a Medium or larger plant to teleport to another plant of the same kind"',
  'Trap The Soul':
    'School="Conjuration (Summoning)" ' +
    'Level=S8,W8 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Imprisons the target in a gem, either by saying the spell (save Will negates; -2 if the target\'s name is also uttered), or by tricking the target into taking a trigger object, allowing no save"',
  'Tree Shape':
    'School=Transmutation ' +
    'Level=D2,R3 ' +
    'Description="Converts self into a tree, with a +10 natural armor bonus and immunity to critical hits, for %{lvl} hr"',
  'Tree Stride':
    'School="Conjuration (Teleportation)" ' +
    'Level=D5,R4 ' +
    'Description=' +
      '"Allows self to move between like trees, up to 3000\' depending on the species, %{lvl} times within %{lvl} hr"',
  'True Resurrection':
    'School="Conjuration (Healing)" ' +
    'Level=C9 ' +
    'Description=' +
      '"Restores life with full health, levels, and prepared spells to a specified willing creature dead up to %{lvl*10} years"',
  'True Seeing':
    'School=Divination ' +
    'Level=Adept5,C5,D7,Knowledge5,S6,W6 ' +
    'Description=' +
      '"Allows touched to see things as they really are (save Will negates) for %{lvl} min: to see through 120\' darkness, illusion, and invisibility, note secret doors, and see the true forms of polymorphed items"',
  'True Strike':
    'School=Divination ' +
    'Level=Assassin1,S1,W1 ' +
    'Description=' +
      '"Gives self +20 on the next attack, ignoring concealment, before the end of the next rd"',

  'Undeath To Death':
    'School=Necromancy ' +
    'Level=C6,S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Destroys %{lvl<?20}d4 HD of undead with up to 8 HD in a 40\' radius (save Will negates), working upward from those with the fewest HD"',
  'Undetectable Alignment':
    'School=Abjuration ' +
    'Level=Assassin2,B1,C2,P2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Conceals the target\'s alignment from divination (save Will negates) for 24 hr" ' +
    'Liquid=Potion',
  'Unhallow':
    'School="Evocation [Evil]" ' +
    'Level=C5,D5 ' +
    'Description=' +
      '"40\' radius around the touched structure or site gives a +2 deflection bonus to Armor Class and +2 saves vs. good, suppresses existing mental control and possession, gives immunity to new attempts to control or possess, bars contact by summoned good creatures, gives -4 to turn and +4 to rebuke undead, and evokes a chosen spell upon specified creatures for 1 year"',
  'Unholy Aura':
    'School="Abjuration [Evil]" ' +
    'Level=C8,Evil8 ' +
    'Description=' +
      '"%{lvl} creatures within 20\' inflict 1d6 points of Strength damage on successful good attackers (save Fortitude negates) and gain a +4 deflection bonus to Armor Class, +4 saves, SR 25 vs. good spells and casters, suppression of existing mental control or possession, and immunity to new attempts to control or possess, for %{lvl} rd"',
  'Unholy Blight':
    'School="Evocation [Evil]" ' +
    'Level=Evil4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Good creatures in a 20\' radius suffer %{lvl//2<?5}d8 HP, or %{lvl<?10}d6 HP if they are outsiders, and are sickened for 1d4 rd (save Will half HP only); neutral creatures suffer half HP only (save Will half)"',
  'Unseen Servant':
    'School="Conjuration (Creation)" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates an invisible servant with Strength 2 and a 15\' Speed that can perform simple tasks for %{lvl} hr"',

  'Vampiric Touch':
    'School=Necromancy ' +
    'Level=S3,W3 ' +
    'Description=' +
      '"Melee touch attack inflicts %{lvl//2<?10}d6 HP on the living target and gives self the same number of temporary hit points for 1 hr"',
  'Veil':
    'School="Illusion (Glamer)" ' +
    'Level=B6,S6,W6 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Makes creatures in a 15\' radius appear to be different creatures (save Will negates for targets; save Will upon interaction disbelieves for others) for concentration + %{lvl} hr"',
  'Ventriloquism':
    'School="Illusion (Figment)" ' +
    'Level=B1,S1,W1 ' +
    'Description=' +
      '"Allows speech to originate from a spot within %{25+lvl//2*5}\' (save Will upon interaction disbelieves) for %{lvl} min"',
  'Virtue':
    'School=Transmutation ' +
    'Level=C0,D0,P1 ' +
    'Description=' +
      '"Gives touched 1 temporary hit point (save Fortitude negates) for 1 min"',
  'Vision':
    'School=Divination ' +
    'Level=S7,W7 ' +
    'Description=' +
      '"Allows a successful caster level check (+25 maximum) to answer a question about a specified person, place, or object; the DC varies from 20 to 30 depending on the familiarity of the subject"',

  'Wail Of The Banshee':
    'School="Necromancy [Death,Sonic]" ' +
    'Level=Death9,S9,W9 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Slays %{lvl} living creatures in a 40\' radius (save Fortitude negates)"',
  'Wall Of Fire':
    'School="Evocation [Fire]" ' +
    'Level=Adept4,D5,Fire4,S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*20}\'x20\' wall or a %{lvl//2*5}\'x20\' ring that inflicts 2d4 HP fire to creatures within 10\' of a chosen side, 1d4 HP fire to creatures within 20\', and 2d6+%{lvl<?20} HP fire when passing through, or double these damages to undead, for concentration + %{lvl} rd"',
  'Wall Of Force':
    'School="Evocation [Force]" ' +
    'Level=S5,W5 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Creates an invisible, impassible, and immobile %{lvl*10} square foot wall for %{lvl} rd; the wall can be damaged only by <i>Disintegrate</i>, <i>Mage\'s Disjunction</i>, a rod of cancellation, or a sphere of annihilation, each of which destroys it"',
  'Wall Of Ice':
    'School="Evocation [Cold]" ' +
    'Level=S4,W4 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*10} square foot wall or a %{lvl+3}\' radius hemisphere of %{lvl}\\"-thick ice for %{lvl} min (save Reflex by adjacent creatures causes the spell to fail); each 10\' section has %{lvl*3} hit points, and passing through a broken section of the wall inflicts 1d6+%{lvl} HP cold"',
  'Wall Of Iron':
    'School="Conjuration (Creation)" ' +
    'Level=S6,W6 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*5} square foot, %{lvl//4}\\"-thick permanent iron wall (the area can be doubled by halving the thickness); if unanchored, the wall falls (a successful DC 40 Strength check pushes it to fall in the desired direction), inflicting 10d6 HP on Large and smaller creatures (save Reflex negates)"',
  'Wall Of Stone':
    'School="Conjuration (Creation) [Earth]" ' +
    'Level=Adept5,C5,D6,Earth5,S5,W5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*5} square foot, %{lvl//4}\\"-thick permanent stone wall (the area can be doubled by halving the thickness) supported by existing stone; each 5\' section has %{lvl//4*15} hit points and hardness 8 (save Reflex avoids entrapment)"',
  'Wall Of Thorns':
    'School="Conjuration (Creation)" ' +
    'Level=D5,Plant5 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates %{lvl*10} cubic feet of thorns that inflict (25-Armor Class) HP slashing, discounting Dexterity and dodge bonuses to Armor Class, for %{lvl*10} min; moving through the thorns requires a Strength check each rd, allowing 5\' of movement for each 5 points that the check exceeds 20"',
  'Warp Wood':
    'School=Transmutation ' +
    'Level=D2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Warps or straightens %{lvl} Small or smaller wooden objects (larger objects reduce the number warped by half for each size category) in a 20\' radius (save Will negates)"',
  'Water Breathing':
    'School=Transmutation ' +
    'Level=C3,D3,S3,W3,Water3 ' +
    'Description=' +
      '"Allows touched living creatures to breathe underwater (save Will negates), dividing %{lvl*2} hr of the ability among them" ' +
    'Liquid=Potion',
  'Water Walk':
    'School="Transmutation [Water]" ' +
    'Level=C3,R3 ' +
    'Description=' +
      '"Allows %{lvl} touched creatures to walk on liquid as if it were a solid surface (save Will negates) for %{lvl*10} min" ' +
    'Liquid=Potion',
  'Waves Of Exhaustion':
    'School=Necromancy ' +
    'Level=S7,W7 ' +
    'Description="60\' cone inflicts exhausted"',
  'Waves Of Fatigue':
    'School=Necromancy ' +
    'Level=S5,W5 ' +
    'Description="30\' cone inflicts fatigued"',
  'Web':
    'School="Conjuration (Creation)" ' +
    'Level=Adept2,S2,W2 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates anchored web strands in a 20\' radius that entangle creatures (save Reflex negates, and a DC 20 Strength or DC 25 Escape Artist breaks free) for %{lvl*10} min; movement through the web requires a Strength or Escape Artist check each rd, allowing 5\' of movement for each 5 points that the check exceeds 10; burning clears the web and inflicts 2d4 HP fire on those within"',
  'Weird':
    'School="Illusion (Phantasm) [Fear,Mind-Affecting]" ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Uses the fears of targets in a 15\' radius to create creatures (save Will upon interaction disbelieves) whose touch kills its target (save Fortitude inflicts 3d6 HP, 1d4 points of Strength damage, and stunned for 1 rd)"',
  'Whirlwind':
    'School="Evocation [Air]" ' +
    'Level=Air8,D8 ' +
    'Description=' +
      '"R%{400+lvl*40}\' Creates a 10\' radius, 30\' high cyclone that moves 60\' as directed each rd, inflicting 3d6 HP on Large and smaller creatures (save Reflex negates), for %{lvl} rd; it traps Medium and smaller creatures (save Reflex negates), inflicting an additional 1d8 HP on each subsequent rd"',
  'Whispering Wind':
    'School="Transmutation [Air]" ' +
    'Level=B2,S2,W2 ' +
    'Description=' +
      '"R%{lvl} miles Allows sending a whispered 25-word message or sound to a familiar 10\' area"',
  'Wind Walk':
    'School="Transmutation [Air]" ' +
    'Level=C6,D7 ' +
    'Description=' +
      '"Allows self and %{lvl//3} touched creatures (save Will negates) to spend 5 rd changing to and from a translucent vapor that can move 60 MPH, for %{lvl} hr"',
  'Wind Wall':
    'School="Evocation [Air]" ' +
    'Level=Air2,C3,D3,R2,S3,W3 ' +
    'Description=' +
      '"R%{100+lvl*10}\' Creates a %{lvl*10}\'x%{lvl*5}\'x2\' curtain of air that scatters objects, bars gasses and Small or smaller flying creatures, and deflects arrows and bolts for %{lvl} rd"',
  'Wish':
    // 'School=Universal ' +
    'Level=S9,W9 ' +
    'Description=' +
      '"Alters reality, with few limits; costs at least 5,000 XP to cast"',
  'Wood Shape':
    'School=Transmutation ' +
    'Level=D2 ' +
    'Description=' +
      '"Reshapes a %{lvl+10} cubic feet piece of wood (save Will negates)"',
  'Word Of Chaos':
    'School="Evocation [Chaotic,Sonic]" ' +
    'Level=C7,Chaos7 ' +
    'Description=' +
      '"Inflicts on nonchaotic creatures within 40\' a set of effects: banishment for 24 hr on extraplanar creatures (save Will -4 negates); killed or destroyed on creatures with up to %{lvl-10} HD; confused for 1d10 min on creatures with up to %{lvl-5} HD; stunned for 1 rd on creatures with up to %{lvl-1} HD; deafened for 1d4 rd on creatures with up to %{lvl} HD"',
  'Word Of Recall':
    'School="Conjuration (Teleportation)" ' +
    'Level=C6,D8 ' +
    'Description=' +
      '"Teleports self, touched objects (save Will negates), and %{lvl//3} Medium or smaller touched willing creatures (larger creatures reduce the number that can accompany by half for each size category) to a chosen sanctuary"',

  'Zone Of Silence':
    'School="Illusion (Glamer)" ' +
    'Level=B4 ' +
    'Description="Prevents sound from escaping a 5\' radius for %{lvl} hr"',
  'Zone Of Truth':
    'School="Enchantment (Compulsion) [Mind-Affecting]" ' +
    'Level=C2,P2 ' +
    'Description=' +
      '"R%{25+lvl//2*5}\' Prevents creatures in a 20\' radius from lying (save Will negates) for %{lvl} min"'

};
SRD35.WEAPONS = {
  'Bastard Sword':'Level=Exotic Category=One-Handed Damage=d10 Threat=19',
  'Battleaxe':'Level=Martial Category=One-Handed Damage=d8 Crit=3',
  'Bolas':'Level=Exotic Category=Ranged Damage=d4 Range=10 Properties=Thrown',
  'Club':
    'Level=Simple Category=One-Handed Damage=d6 Range=10 Properties=Thrown',
  'Composite Longbow':
    'Level=Martial Category=Ranged Damage=d8 Crit=3 Range=110 ' +
    'Properties=Projectile',
  'Composite Shortbow':
    'Level=Martial Category=Ranged Damage=d6 Crit=3 Range=70 ' +
    'Properties=Projectile',
  'Dagger':
    'Level=Simple Category=Light Damage=d4 Threat=19 Range=10 Properties=Thrown',
  'Dart':'Level=Simple Category=Ranged Damage=d4 Range=20 Properties=Thrown',
  'Dire Flail':
    'Level=Exotic Category=Two-Handed Damage=d8/d8 Properties=Double',
  'Dwarven Urgrosh':
    'Level=Exotic Category=Two-Handed Damage=d8/d6 Crit=3 Properties=Double',
  'Dwarven Waraxe':'Level=Exotic Category=One-Handed Damage=d10 Crit=3',
  'Falchion':'Level=Martial Category=Two-Handed Damage=2d4 Threat=18',
  'Flail':'Level=Martial Category=One-Handed Damage=d8',
  'Gauntlet':'Level=Unarmed Category=Unarmed Damage=d3',
  'Glaive':
    'Level=Martial Category=Two-Handed Damage=d10 Crit=3 Properties=Reach',
  'Gnome Hooked Hammer':
    'Level=Exotic Category=Two-Handed Damage=d8/d6 Crit=4 Properties=Double',
  'Greataxe':'Level=Martial Category=Two-Handed Damage=d12 Crit=3',
  'Greatclub':'Level=Martial Category=Two-Handed Damage=d10',
  'Greatsword':'Level=Martial Category=Two-Handed Damage=2d6 Threat=19',
  'Guisarme':
    'Level=Martial Category=Two-Handed Damage=2d4 Crit=3 Properties=Reach',
  'Halberd':'Level=Martial Category=Two-Handed Damage=d10 Crit=3',
  'Hand Crossbow':
    'Level=Exotic Category=Ranged Damage=d4 Threat=19 Range=30 ' +
    'Properties=Projectile',
  'Handaxe':'Level=Martial Damage=d6 Category=Light Crit=3',
  'Heavy Crossbow':
    'Level=Simple Category=Ranged Damage=d10 Threat=19 Range=120 ' +
    'Properties=Projectile',
  'Heavy Flail':'Level=Martial Category=Two-Handed Damage=d10 Threat=19',
  'Heavy Mace':'Level=Simple Category=One-Handed Damage=d8',
  'Heavy Pick':'Level=Martial Category=One-Handed Damage=d6 Crit=4',
  'Heavy Shield':'Level=Martial Category=One-Handed Damage=d4',
  'Heavy Spiked Shield':'Level=Martial Category=One-Handed Damage=d6',
  'Improvised':'Level=Exotic Category=Ranged Damage=d4 Range=10 Properties=Thrown',
  'Javelin':'Level=Simple Category=Ranged Damage=d6 Range=30 Properties=Thrown',
  'Kama':'Level=Exotic Category=Light Damage=d6',
  'Kukri':'Level=Martial Category=Light Damage=d4 Threat=18',
  'Lance':'Level=Martial Category=Two-Handed Damage=d8 Crit=3 Properties=Reach',
  'Light Crossbow':
    'Level=Simple Category=Ranged Damage=d8 Threat=19 Range=80 ' +
    'Properties=Projectile',
  'Light Hammer':
    'Level=Martial Category=Light Damage=d4 Range=20 Properties=Thrown',
  'Light Mace':'Level=Simple Category=Light Damage=d6',
  'Light Pick':'Level=Martial Category=Light Damage=d4 Crit=4',
  'Light Shield':'Level=Martial Category=Light Damage=d3',
  'Light Spiked Shield':'Level=Martial Category=Light Damage=d4',
  'Longbow':
    'Level=Martial Category=Ranged Damage=d8 Crit=3 Range=100 ' +
    'Properties=Projectile',
  'Longspear':
    'Level=Simple Category=Two-Handed Damage=d8 Crit=3 Properties=Reach',
  'Longsword':'Level=Martial Category=One-Handed Damage=d8 Threat=19',
  'Morningstar':'Level=Simple Category=One-Handed Damage=d8',
  'Net':'Level=Exotic Category=Ranged Damage=None Range=10 Properties=Thrown',
  'Nunchaku':'Level=Exotic Category=Light Damage=d6',
  'Orc Double Axe':
    'Level=Exotic Category=Two-Handed Damage=d8/d8 Crit=3 Properties=Double',
  'Punching Dagger':'Level=Simple Category=Light Damage=d4 Crit=3',
  'Quarterstaff':
    'Level=Simple Category=Two-Handed Damage=d6/d6 Properties=Double',
  'Ranseur':
    'Level=Martial Category=Two-Handed Damage=2d4 Crit=3 Properties=Reach',
  'Rapier':'Level=Martial Category=One-Handed Damage=d6 Threat=18',
  'Repeating Heavy Crossbow':
    'Level=Exotic Category=Ranged Damage=d10 Threat=19 Range=120 ' +
    'Properties=Projectile',
  'Repeating Light Crossbow':
    'Level=Exotic Category=Ranged Damage=d8 Threat=19 Range=80 ' +
    'Properties=Projectile',
  'Sai':'Level=Exotic Category=Light Damage=d4 Range=10 Properties=Thrown',
  'Sap':'Level=Martial Category=Light Damage=d6',
  'Scimitar':'Level=Martial Category=One-Handed Damage=d6 Threat=18',
  'Scythe':'Level=Martial Category=Two-Handed Damage=2d4 Crit=4',
  'Short Sword':'Level=Martial Category=Light Damage=d6 Threat=19',
  'Shortbow':
    'Level=Martial Category=Ranged Damage=d6 Crit=3 Range=60 ' +
    'Properties=Projectile',
  'Shortspear':
    'Level=Simple Category=One-Handed Damage=d6 Range=20 Properties=Thrown',
  'Shuriken':
    'Level=Exotic Category=Ranged Damage=d2 Range=10 Properties=Thrown',
  'Siangham':'Level=Exotic Category=Light Damage=d6',
  'Sickle':'Level=Simple Category=Light Damage=d6',
  'Sling':
    'Level=Simple Category=Ranged Damage=d4 Range=50 Properties=Projectile',
  'Spear':
    'Level=Simple Category=Two-Handed Damage=d8 Crit=3 Range=20 ' +
    'Properties=Thrown',
  'Spiked Armor':'Level=Martial Category=Light Damage=d6',
  'Spiked Chain':'Level=Exotic Category=Two-Handed Damage=2d4 Properties=Reach',
  'Spiked Gauntlet':'Level=Simple Category=Light Damage=d4',
  'Throwing Axe':
    'Level=Martial Category=Light Damage=d6 Range=10 Properties=Thrown',
  'Trident':
    'Level=Martial Category=One-Handed Damage=d8 Range=10 Properties=Thrown',
  'Two-Bladed Sword':
    'Level=Exotic Category=Two-Handed Damage=d8/d8 Threat=19 Properties=Double',
  'Unarmed Strike':'Level=Unarmed Category=Unarmed Damage=d3',
  'Warhammer':'Level=Martial Category=One-Handed Damage=d8 Crit=3',
  'Whip':'Level=Exotic Category=One-Handed Damage=d3 Properties=Reach'
};
SRD35.CLASSES = {
  'Barbarian':
    'Require="alignment !~ \'Lawful\'" ' +
    'HitDie=d12 Attack=1 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Fast Movement (Barbarian)","1:Illiteracy","1:Rage",' +
      '"2:Uncanny Dodge","3:Trap Sense","5:Improved Uncanny Dodge",' +
      '"7:Damage Reduction","11:Greater Rage","14:Indomitable Will",' +
      '"17:Tireless Rage","20:Mighty Rage"',
  'Bard':
    'Require="alignment !~ \'Lawful\'" ' +
    'HitDie=d6 Attack=3/4 SkillPoints=6 Fortitude=1/3 Reflex=1/2 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Longsword; Rapier; Sap; Short Sword; Shortbow; Whip)",' +
      '"1:Bardic Knowledge","1:Bardic Music","1:Simple Somatics",' +
      '"Max \'^skills.Perform\' >= 3 ? 1:Countersong",' +
      '"Max \'^skills.Perform\' >= 3 ? 1:Fascinate",' +
      '"Max \'^skills.Perform\' >= 3 ? 1:Inspire Courage",' +
      '"Max \'^skills.Perform\' >= 6 ? 3:Inspire Competence",' +
      '"Max \'^skills.Perform\' >= 9 ? 6:Suggestion",' +
      '"Max \'^skills.Perform\' >= 12 ? 9:Inspire Greatness",' +
      '"Max \'^skills.Perform\' >= 15 ? 12:Song Of Freedom",' +
      '"Max \'^skills.Perform\' >= 18 ? 15:Inspire Heroics",' +
      '"Max \'^skills.Perform\' >= 21 ? 18:Mass Suggestion" ' +
    'CasterLevelArcane=levels.Bard ' +
    'SpellAbility=Charisma ' +
    'SpellsAvailable=' +
      'B0:4@1;5@2;6@3,' +
      'B1:2@2;3@3;4@5;5@15,' +
      'B2:2@4;3@5;4@7;5@17,' +
      'B3:2@7;3@8;4@10;5@18,' +
      'B4:2@10;3@11;4@13;5@19,' +
      'B5:2@13;3@14;4@16;5@20,' +
      'B6:2@16;3@17;4@19 ' +
    'SpellSlots=' +
      'B0:2@1;3@2;4@14,' +
      'B1:0@2;1@3;2@4;3@5;4@15,' +
      'B2:0@4;1@5;2@6;3@8;4@16,' +
      'B3:0@7;1@8;2@9;3@11;4@17,' +
      'B4:0@10;1@11;2@12;3@14;4@18,' +
      'B5:0@13;1@14;2@15;3@17;4@19,' +
      'B6:0@16;1@17;2@18;3@19;4@20',
  'Cleric':
    'HitDie=d8 Attack=3/4 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons)",' +
      '"1:Aura","1:Spontaneous Casting (Cleric)","1:Turn Undead" '+
    'Selectables=' +
      // Note: deity 'None' overrides domain match; handled by classRulesExtra
      '"deityDomains =~ \'Air\' ? 1:Air Domain:Domain",' +
      '"deityDomains =~ \'Animal\' ? 1:Animal Domain:Domain",' +
      '"alignment =~ \'Chaotic\' && deityDomains =~ \'Chaos\' ? ' +
        '1:Chaos Domain:Domain",' +
      '"deityDomains =~ \'Death\' ? 1:Death Domain:Domain",' +
      '"deityDomains =~ \'Destruction\' ? 1:Destruction Domain:Domain",' +
      '"deityDomains =~ \'Earth\' ? 1:Earth Domain:Domain",' +
      '"alignment =~ \'Evil\' && deityDomains =~ \'Evil\' ? ' +
        '1:Evil Domain:Domain",' +
      '"deityDomains =~ \'Fire\' ? 1:Fire Domain:Domain",' +
      '"alignment =~ \'Good\' && deityDomains =~ \'Good\' ? ' +
        '1:Good Domain:Domain",' +
      '"deityDomains =~ \'Healing\' ? 1:Healing Domain:Domain",' +
      '"deityDomains =~ \'Knowledge\' ? 1:Knowledge Domain:Domain",' +
      '"alignment =~ \'Lawful\' && deityDomains =~ \'Law\' ? ' +
        '1:Law Domain:Domain",' +
      '"deityDomains =~ \'Luck\' ? 1:Luck Domain:Domain",' +
      '"deityDomains =~ \'Magic\' ? 1:Magic Domain:Domain",' +
      '"deityDomains =~ \'Plant\' ? 1:Plant Domain:Domain",' +
      '"deityDomains =~ \'Protection\' ? 1:Protection Domain:Domain",' +
      '"deityDomains =~ \'Strength\' ? 1:Strength Domain:Domain",' +
      '"deityDomains =~ \'Sun\' ? 1:Sun Domain:Domain",' +
      '"deityDomains =~ \'Travel\' ? 1:Travel Domain:Domain",' +
      '"deityDomains =~ \'Trickery\' ? 1:Trickery Domain:Domain",' +
      '"deityDomains =~ \'War\' ? 1:War Domain:Domain",' +
      '"deityDomains =~ \'Water\' ? 1:Water Domain:Domain" ' +
    'CasterLevelDivine=levels.Cleric ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'C0:3@1;4@2;5@4;6@7,' +
      'C1:1@1;2@2;3@4;4@7;5@11,' +
      'C2:1@3;2@4;3@6;4@9;5@13,' +
      'C3:1@5;2@6;3@8;4@11;5@15,' +
      'C4:1@7;2@8;3@10;4@13;5@17,' +
      'C5:1@9;2@10;3@12;4@15;5@19,' +
      'C6:1@11;2@12;3@14;4@17,' +
      'C7:1@13;2@14;3@16;4@19,' +
      'C8:1@15;2@16;3@18;4@20,' +
      'C9:1@17;2@18;3@19;4@20,' +
      'Domain1:1@1,' +
      'Domain2:1@3,' +
      'Domain3:1@5,' +
      'Domain4:1@7,' +
      'Domain5:1@9,' +
      'Domain6:1@11,' +
      'Domain7:1@13,' +
      'Domain8:1@15,' +
      'Domain9:1@17',
  'Druid':
    'Require=' +
      '"alignment =~ \'Neutral\'",' +
      '"armor =~ \'None|Hide|^Leather|Padded\'",' +
      '"shield =~ \'None|Wooden\'" ' +
    'HitDie=d8 Attack=3/4 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Shield)",' +
      '"1:Weapon Proficiency (Club; Dagger; Dart; Quarterstaff; Scimitar; Sickle; Shortspear; Sling; Spear)",' +
      '"1:Animal Companion","1:Nature Sense","1:Spontaneous Casting (Druid)",' +
      '"1:Wild Empathy","2:Woodland Stride","3:Trackless Step",' +
      '"4:Resist Nature\'s Lure","5:Wild Shape","9:Venom Immunity",' +
      '"13:A Thousand Faces","15:Timeless Body" ' +
    'Languages=Druidic ' +
    'CasterLevelDivine=levels.Druid ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'D0:3@1;4@2;5@4;6@7,' +
      'D1:1@1;2@2;3@4;4@7;5@11,' +
      'D2:1@3;2@4;3@6;4@9;5@13,' +
      'D3:1@5;2@6;3@8;4@11;5@15,' +
      'D4:1@7;2@8;3@10;4@13;5@17,' +
      'D5:1@9;2@10;3@12;4@15;5@19,' +
      'D6:1@11;2@12;3@14;4@17,' +
      'D7:1@13;2@14;3@16;4@19,' +
      'D8:1@15;2@16;3@18;4@20,' +
      'D9:1@17;2@18;3@19;4@20',
  'Fighter':
    'HitDie=d10 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield; Tower Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Bonus Feats (Fighter)"',
  'Monk':
    'Require="alignment =~ \'Lawful\'" ' +
    'HitDie=d8 Attack=3/4 SkillPoints=4 Fortitude=1/2 Reflex=1/2 Will=1/2 ' +
    'Features=' +
      '"1:Weapon Proficiency (Club; Dagger; Handaxe; Heavy Crossbow; Javelin; Kama; Light Crossbow; Nunchaku; Quarterstaff; Sai; Shuriken; Siangham; Sling)",' +
      '"1:Armor Class Bonus","1:Flurry Of Blows","1:Bonus Feats (Monk)",' +
      '"1:Unarmed Strike","2:Evasion","3:Fast Movement (Monk)",' +
      '"3:Still Mind","4:Ki Strike","4:Slow Fall","5:Purity Of Body",' +
      '"7:Wholeness Of Body","9:Improved Evasion","11:Diamond Body",' +
      '"12:Abundant Step","13:Diamond Soul","15:Quivering Palm",' +
      '"17:Timeless Body","17:Tongue Of The Sun And Moon","19:Empty Body",' +
      '"20:Perfect Self" ' +
    'Selectables=' +
      '"1:Improved Grapple:Bonus Feats","1:Stunning Fist:Bonus Feats",' +
      '"2:Combat Reflexes:Bonus Feats","2:Deflect Arrows:Bonus Feats",' +
      '"6:Improved Disarm:Bonus Feats","6:Improved Trip:Bonus Feats"',
  'Paladin':
    'Require="alignment == \'Lawful Good\'" ' +
    'HitDie=d10 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Aura Of Good","1:Detect Evil","1:Smite Evil","2:Divine Grace",' +
      '"charisma >= 12 ? 2:Lay On Hands","3:Aura Of Courage",' +
      '"3:Divine Health","4:Turn Undead","5:Special Mount",' +
      '"6:Remove Disease" ' +
    'CasterLevelDivine="levels.Paladin < 4 ? null : Math.floor(levels.Paladin/2)" ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'P1:0@4;1@6;2@14;3@18,' +
      'P2:0@8;1@10;2@16;3@19,' +
      'P3:0@11;1@12;2@17;3@19,' +
      'P4:0@14;1@15;2@19;3@20',
  'Ranger':
    'HitDie=d8 Attack=1 SkillPoints=6 Fortitude=1/2 Reflex=1/2 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Favored Enemy","1:Track","1:Wild Empathy","2:Combat Style",' +
      '"3:Endurance","4:Animal Companion","6:Improved Combat Style",' +
      '"7:Woodland Stride","8:Swift Tracker","9:Evasion",' +
      '"11:Combat Style Mastery","13:Camouflage","17:Hide In Plain Sight" ' +
    'Selectables=' +
      '"2:Combat Style (Archery):Combat Style",' +
      '"2:Combat Style (Two-Weapon Combat):Combat Style" ' +
    'CasterLevelDivine="levels.Ranger < 4 ? null : Math.floor(levels.Ranger/2)" ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'R1:0@4;1@6;2@14;3@18,' +
      'R2:0@8;1@10;2@16;3@19,' +
      'R3:0@11;1@12;2@17;3@19,' +
      'R4:0@14;1@15;2@19;3@20',
  'Rogue':
    'HitDie=d6 Attack=3/4 SkillPoints=8 Fortitude=1/3 Reflex=1/2 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light)",' +
      '"1:Weapon Proficiency (Simple Weapons; Hand Crossbow; Rapier; Sap; Shortbow; Short Sword)",' +
      '"1:Sneak Attack","1:Trapfinding","2:Evasion","3:Trap Sense",' +
      '"4:Uncanny Dodge","8:Improved Uncanny Dodge","10:Special Ability" ' +
    'Selectables=' +
      '"10:Crippling Strike:Special Ability",' +
      '"10:Defensive Roll:Special Ability",' +
      '"10:Feat (Rogue):Special Ability",' +
      '"10:Improved Evasion:Special Ability",' +
      '"10:Opportunist:Special Ability",' +
      '"10:Skill Mastery:Special Ability",' +
      '"10:Slippery Mind:Special Ability"',
  'Sorcerer':
    'HitDie=d4 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Weapon Proficiency (Simple Weapons)","1:Summon Familiar" ' +
    'CasterLevelArcane=levels.Sorcerer ' +
    'SpellAbility=Charisma ' +
    'SpellsAvailable=' +
      'S0:4@1;5@2;6@4;7@6;8@8;9@10,' +
      'S1:2@1;3@3;4@5;5@7,' +
      'S2:1@4;2@5;3@7;4@9;5@11,' +
      'S3:1@6;2@7;3@9;4@11,' +
      'S4:1@8;2@9;3@11;4@13,' +
      'S5:1@10;2@11;3@13;4@15,' +
      'S6:1@12;2@13;3@15,' +
      'S7:1@14;2@15;3@17,' +
      'S8:1@16;2@17;3@19,' +
      'S9:1@18;2@19;3@20 ' +
    'SpellSlots=' +
      'S0:5@1;6@2,' +
      'S1:3@1;4@2;5@3;6@4,' +
      'S2:3@4;4@5;5@6;6@7,' +
      'S3:3@6;4@7;5@8;6@9,' +
      'S4:3@8;4@9;5@10;6@11,' +
      'S5:3@10;4@11;5@12;6@13,' +
      'S6:3@12;4@13;5@14;6@15,' +
      'S7:3@14;4@15;5@16;6@17,' +
      'S8:3@16;4@17;5@18;6@19,' +
      'S9:3@18;4@19;6@20',
  'Wizard':
    'HitDie=d4 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Weapon Proficiency (Club; Dagger; Heavy Crossbow; Light Crossbow; Quarterstaff)",' +
      '"1:Summon Familiar","1:Scribe Scroll","1:School Opposition",' +
      '"1:School Specialization","5:Bonus Feats (Wizard)" ' +
    'Selectables=' +
      '"1:School Specialization (None):Specialization",' +
      QuilvynUtils.getKeys(SRD35.SCHOOLS).map(x => '"1:School Specialization (' + x + '):Specialization"').join(',') + ',' +
      QuilvynUtils.getKeys(SRD35.SCHOOLS).filter(x => x != 'Divination').map(x => '"1:School Opposition (' + x + '):Opposition"').join(',') + ' ' +
    'CasterLevelArcane=levels.Wizard ' +
    'SpellAbility=Intelligence ' +
    'SpellSlots=' +
      'W0:3@1;4@2,' +
      'W1:1@1;2@2;3@4;4@7,' +
      'W2:1@3;2@4;3@6;4@9,' +
      'W3:1@5;2@6;3@8;4@11,' +
      'W4:1@7;2@8;3@10;4@13,' +
      'W5:1@9;2@10;3@12;4@15,' +
      'W6:1@11;2@12;3@14;4@17,' +
      'W7:1@13;2@14;3@16;4@19,' +
      'W8:1@15;2@16;3@18;4@20,' +
      'W9:1@17;2@18;3@19;4@20'
};
SRD35.NPC_CLASSES = {
  'Adept':
    'HitDie=d6 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Weapon Proficiency (Simple Weapons)","2:Summon Familiar" ' +
    'Skills=' +
      'Concentration,Craft,"Handle Animal",Heal,Knowledge,Profession,' +
      'Spellcraft,Survival ' +
    'CasterLevelDivine=levels.Adept ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'Adept0:3@1,' +
      'Adept1:1@1;2@3;3@7,' +
      'Adept2:0@4;1@5;2@7;3@11,' +
      'Adept3:0@8;1@9;2@11;3@15,' +
      'Adept4:0@12;1@13;2@15;3@19,' +
      'Adept5:0@16;1@17;2@19',
  'Aristocrat':
    'HitDie=d8 Attack=3/4 SkillPoints=4 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)" ' +
    'Skills=' +
      'Appraise,Bluff,Diplomacy,Disguise,Forgery,"Gather Information",' +
      '"Handle Animal",Intimidate,Knowledge,Listen,Perform,Ride,' +
      '"Sense Motive","Speak Language",Spot,Swim,Survival',
  'Commoner':
    'HitDie=d4 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/3 ' +
    'Features=' +
      '"1:Weapon Proficiency (Simple Weapons)" ' +
    'Skills=' +
      'Climb,Craft,"Handle Animal",Jump,Listen,Profession,Ride,Spot,Swim,' +
      '"Use Rope"',
  'Expert':
    'HitDie=d6 Attack=3/4 SkillPoints=6 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Features=' +
      '"1:Armor Proficiency (Light)","1:Weapon Proficiency (Simple Weapons)",' +
      '"1:Expert Skills"',
  'Warrior':
    'HitDie=d8 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)" ' +
    'Skills=' +
      'Climb,"Handle Animal",Intimidate,Jump,Ride,Swim'
};
SRD35.PRESTIGE_CLASSES = {
  'Arcane Archer':
    'Require=' +
      '"baseAttack >= 6","casterLevelArcane >= 1",' +
      '"features.Point-Blank Shot","features.Precise Shot",' +
      '"features.Weapon Focus (Longbow) || ' +
      ' features.Weapon Focus (Composite Longbow) || ' +
      ' features.Weapon Focus (Shortbow) || ' +
      ' features.Weapon Focus (Composite Shortbow)",' +
      '"race =~ \'Elf\'" ' +
    'HitDie=d8 Attack=1 SkillPoints=4 Fortitude=1/2 Reflex=1/2 Will=1/3 ' +
    'Skills=' +
      'Craft,Hide,Listen,"Move Silently",Ride,Spot,Survival,"Use Rope" ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Enhance Arrow","2:Imbue Arrow","4:Seeker Arrow","6:Phase Arrow",' +
      '"8:Hail Of Arrows","10:Arrow Of Death"',
  'Arcane Trickster':
    'Require=' +
      '"alignment !~ \'Lawful\'","sneakAttack >= 2",' +
      '"skills.Decipher Script >= 7","skills.Disable Device >= 7",' +
      '"skills.Escape Artist >= 7","skills.Knowledge (Arcana) >= 4",' +
      '"Sum \'^spells\\.Mage Hand\' >= 1",' +
      '"Sum \'^spells\\..*(AS|B|S|W)3\' >= 1" ' +
    'HitDie=d4 Attack=1/2 SkillPoints=4 Fortitude=1/3 Reflex=1/2 Will=1/2 ' +
    'Skills=' +
      'Appraise,Balance,Bluff,Climb,Concentration,Craft,"Decipher Script",' +
      'Diplomacy,"Disable Device",Disguise,"Escape Artist",' +
      '"Gather Information",Hide,Jump,Knowledge,Listen,"Move Silently",' +
      '"Open Lock",Profession,"Sense Motive",Search,"Sleight Of Hand",' +
      '"Speak Language",Spellcraft,Spot,Swim,Tumble,"Use Rope" ' +
    'Features=' +
       '"1:Arcane Caster Level Bonus","1:Ranged Legerdemain",' +
       '"2:Sneak Attack","3:Impromptu Sneak Attack"',
  'Archmage':
    'Require=' +
      '"features.Skill Focus (Spellcraft)",' +
      '"Sum \'^features\\.Spell Focus\' >= 2",' +
      '"skills.Knowledge (Arcana) >= 15","skills.Spellcraft >= 15",' +
      '"spellSlots.S7||spellSlots.W7","level5SpellSchools >= 5" ' +
    'HitDie=d4 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Concentration,"Craft (Alchemy)",Knowledge,Profession,Search,' +
      'Spellcraft ' +
    'Features=' +
      '"1:Arcane Caster Level Bonus","1:High Arcana" ' +
    'Selectables=' +
      '"1:Arcane Fire:High Arcana",' +
      '"1:Arcane Reach:High Arcana",' +
      '"1:Mastery Of Counterspelling:High Arcana",' +
      '"1:Mastery Of Elements:High Arcana",' +
      '"1:Mastery Of Shaping:High Arcana",' +
      '"1:Spell Power:High Arcana",' +
      '"1:Spell-Like Ability:High Arcana"',
  'Assassin':
    'Require=' +
      '"alignment =~ \'Evil\'","skills.Disguise >= 4","skills.Hide >= 8",' +
      '"skills.Move Silently >= 8" ' +
    'HitDie=d6 Attack=3/4 SkillPoints=4 Fortitude=1/3 Reflex=1/2 Will=1/3 ' +
    'Skills=' +
      'Balance,Bluff,Climb,Craft,"Decipher Script",Diplomacy,' +
      '"Disable Device",Disguise,"Escape Artist",Forgery,' +
      '"Gather Information",Hide,Intimidate,Jump,Listen,"Move Silently",' +
      '"Open Lock",Search,"Sense Motive","Sleight Of Hand",Spot,Swim,Tumble,' +
      '"Use Magic Device","Use Rope" ' +
    'Features=' +
      '"1:Armor Proficiency (Light)",' +
      '"1:Weapon Proficiency (Composite Shortbow; Dagger; Dart; Hand Crossbow; Heavy Crossbow; Light Crossbow; Punching Dagger; Rapier; Sap; Shortbow; Short Sword)",' +
      '"1:Death Attack","1:Poison Use","1:Sneak Attack",' +
      '"2:Save Bonus Against Poison","2:Uncanny Dodge",' +
      '"5:Improved Uncanny Dodge","8:Hide In Plain Sight" ' +
    'CasterLevelArcane=levels.Assassin ' +
    'SpellAbility=Intelligence ' +
    'SpellSlots=' +
      'Assassin1:0@1;1@2;2@3;3@4,' +
      'Assassin2:0@3;1@4;2@5;3@6,' +
      'Assassin3:0@5;1@6;2@7;3@8,' +
      'Assassin4:0@7;1@8;2@9;3@10',
  'Blackguard':
    'Require=' +
      '"alignment =~ \'Evil\'","baseAttack >= 6",features.Cleave,' +
      '"features.Improved Sunder","features.Power Attack","skills.Hide >= 5",' +
      '"skills.Knowledge (Religion) >= 2" ' +
    'HitDie=d10 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Skills=' +
      'Concentration,Craft,Diplomacy,"Handle Animal",Heal,Hide,Intimidate,' +
      '"Knowledge (Religion)",Profession,Ride ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Aura Of Evil","1:Detect Good","1:Fiendish Summoning",' +
      '"1:Lay On Hands (Blackguard)","1:Poison Use","2:Smite Good",' +
      '"2:Dark Blessing","3:Aura Of Despair","3:Command Undead",' +
      '"4:Sneak Attack","5:Fiendish Servant","5:Undead Companion" ' +
    'CasterLevelDivine=levels.Blackguard ' +
    'SpellAbility=Wisdom ' +
    'SpellSlots=' +
      'Blackguard1:0@1;1@2;2@7,' +
      'Blackguard2:0@3;1@4;2@9,' +
      'Blackguard3:0@5;1@6;2@10,' +
      'Blackguard4:0@7;1@8',
  'Dragon Disciple':
    'Require=' +
      'languages.Draconic,"race !~ \'Dragon\'",' +
      '"skills.Knowledge (Arcana) >= 8",' +
      '"levels.Bard > 0 || levels.Sorcerer > 0 || levels.Assassin > 0" ' +
      // i.e., Arcane spells w/out prep
    'HitDie=d12 Attack=3/4 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Concentration,Craft,Diplomacy,"Escape Artist","Gather Information",' +
      'Knowledge,Listen,Profession,Search,"Speak Language",Spellcraft,Spot ' +
    'Features=' +
      '"1:Bonus Spells","1:Natural Armor Increase","2:Claws And Bite",' +
      '"2:Ability Boost","3:Breath Weapon","5:Blindsense",' +
      '"9:Wings","10:Darkvision","10:Dragon Apotheosis","10:Low-Light Vision"',
  'Duelist':
    'Require=' +
      '"baseAttack >= 6",features.Dodge,features.Mobility,' +
      '"features.Weapon Finesse","Sum \'^skills\\.Perform\' >= 6",' +
      '"skills.Tumble >= 5" ' +
    'HitDie=d10 Attack=1 SkillPoints=4 Fortitude=1/3 Reflex=1/2 Will=1/3 ' +
    'Skills=' +
      'Balance,Bluff,"Escape Artist",Jump,Listen,Perform,"Sense Motive",' +
      'Spot,Tumble ' +
    'Features=' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Canny Defense","2:Improved Reaction","3:Enhanced Mobility",4:Grace,' +
      '"5:Precise Strike","6:Acrobatic Charge","7:Elaborate Parry",' +
      '"9:Deflect Arrows"',
  'Dwarven Defender':
    'Require=' +
      '"alignment =~ \'Lawful\'","baseAttack >= 7",features.Dodge,' +
      'features.Endurance,features.Toughness,"race =~ \'Dwarf\'" ' +
    'HitDie=d12 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Craft,Listen,"Sense Motive",Spot ' +
    'Features=' +
      '"1:Armor Proficiency (Light; Medium; Heavy; Shield)",' +
      '"1:Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"1:Armor Class Bonus (Dwarven Defender)","1:Defensive Stance",' +
      '"2:Uncanny Dodge","4:Trap Sense","6:Damage Reduction",' +
      '"6:Improved Uncanny Dodge","8:Mobile Defense"',
  'Eldritch Knight':
    'Require=' +
      '"features.Weapon Proficiency (Simple Weapons; Martial Weapons)",' +
      '"Sum \'^spells\\..*[BSW]3\' >= 1" ' +
    'HitDie=d6 Attack=1 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Skills=' +
      'Concentration,Craft,"Decipher Script",Jump,"Knowledge (Arcana)",' +
      '"Knowledge (Nobility)",Ride,"Sense Motive",Spellcraft,Swim ' +
    'Features=' +
      '"1:Bonus Feat (Eldritch Knight)","2:Arcane Caster Level Bonus"',
  'Hierophant':
    'Require=' +
      '"skills.Knowledge (Religion) >= 15","spellSlots.C7||spellSlots.D7",' +
      '"sumMetamagicFeats > 0" ' +
    'HitDie=d8 Attack=1/2 SkillPoints=2 Fortitude=1/2 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Concentration,Craft,Diplomacy,Heal,"Knowledge (Arcana)",' +
      '"Knowledge (Religion)",Profession,Spellcraft ' +
    'Features=' +
      '"1:Divine Power Bonus","1:Special Ability (Hierophant)" ' +
    'Selectables=' +
      '"1:Blast Infidel:Special Ability",' +
      '"1:Divine Reach:Special Ability",' +
      '"1:Faith Healing:Special Ability",' +
      '"1:Metamagic Feat:Special Ability",' +
      '"1:Spell Power:Special Ability",' +
      '"1:Spell-Like Ability:Special Ability",' +
      '"levels.Cleric > 0 ? 1:Mastery Of Energy:Special Ability",' +
      '"levels.Cleric > 0 ? 1:Gift Of The Divine:Special Ability",' +
      '"levels.Druid > 0 ? 1:Power Of Nature:Special Ability"',
  'Horizon Walker':
    'Require=' +
      'features.Endurance,"skills.Knowledge (Geography) >= 8" ' +
    'HitDie=d8 Attack=1 SkillPoints=4 Fortitude=1/2 Reflex=1/3 Will=1/3 ' +
    'Skills=' +
      'Balance,Climb,Diplomacy,"Handle Animal",Hide,"Knowledge (Geography)",' +
      'Listen,"Move Silently",Profession,Ride,"Speak Language",Spot,Survival ' +
    'Features=' +
      '"1:Terrain Mastery" ' +
    'Selectables=' +
      '"1:Terrain Mastery (Aquatic):Terrain Mastery",' +
      '"1:Terrain Mastery (Desert):Terrain Mastery",' +
      '"1:Terrain Mastery (Forest):Terrain Mastery",' +
      '"1:Terrain Mastery (Hills):Terrain Mastery",' +
      '"1:Terrain Mastery (Marsh):Terrain Mastery",' +
      '"1:Terrain Mastery (Mountains):Terrain Mastery",' +
      '"1:Terrain Mastery (Plains):Terrain Mastery",' +
      '"1:Terrain Mastery (Underground):Terrain Mastery",' +
      '"6:Terrain Mastery (Aligned):Terrain Mastery",' +
      '"6:Terrain Mastery (Cavernous):Terrain Mastery",' +
      '"6:Terrain Mastery (Cold):Terrain Mastery",' +
      '"6:Terrain Mastery (Fiery):Terrain Mastery",' +
      '"6:Terrain Mastery (Shifting):Terrain Mastery",' +
      '"6:Terrain Mastery (Weightless):Terrain Mastery"',
  'Loremaster':
    'Require=' +
      '"Sum \'^features\\.Skill Focus .Knowledge\' >= 1",' +
      '"Sum \'^spells\\..*Divi\' >= 7","Sum \'^spells\\..*3 Divi\' >= 1",' +
      '"Sum \'^skills\\.Knowledge\' >= 20",' +
      '"sumWizardFeats >= 3","countKnowledgeSkillsGe10 >= 2" ' +
    'HitDie=d4 Attack=1/2 SkillPoints=4 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Appraise,Concentration,"Craft (Alchemy)","Decipher Script",' +
      '"Gather Information","Handle Animal",Heal,Knowledge,Perform,' +
      'Profession,"Speak Language",Spellcraft,"Use Magic Device" ' +
    'Features=' +
      '"1:Caster Level Bonus","1:Secret","2:Lore","4:Bonus Languages",' +
      '"6:Greater Lore","10:True Lore" ' +
    'Selectables=' +
      '"loremasterLevelPlusInt >= 8 ? 1:Applicable Knowledge:Secret",' +
      '"loremasterLevelPlusInt >= 7 ? 1:Dodge Trick:Secret",' +
      '"loremasterLevelPlusInt >= 1 ? 1:Instant Mastery:Secret",' +
      '"loremasterLevelPlusInt >= 10 ? 1:More Newfound Arcana:Secret",' +
      '"loremasterLevelPlusInt >= 9 ? 1:Newfound Arcana:Secret",' +
      '"loremasterLevelPlusInt >= 2 ? 1:Secret Health:Secret",' +
      '"loremasterLevelPlusInt >= 5 ? 1:Secret Knowledge Of Avoidance:Secret",' +
      '"loremasterLevelPlusInt >= 3 ? 1:Secrets Of Inner Strength:Secret",' +
      '"loremasterLevelPlusInt >= 4 ? 1:The Lore Of True Stamina:Secret",' +
      '"loremasterLevelPlusInt >= 6 ? 1:Weapon Trick:Secret"',
  'Mystic Theurge':
    'Require=' +
      '"casterLevelArcane >= 2","casterLevelDivine >= 2",' +
      '"skills.Knowledge (Arcana) >= 6","skills.Knowledge (Religion) >= 6" ' +
    'HitDie=d4 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Concentration,Craft,"Decipher Script","Knowledge (Arcana)",' +
      '"Knowledge (Religion)",Profession,"Sense Motive",Spellcraft ' +
    'Features=' +
      '"1:Arcane Caster Level Bonus","1:Divine Caster Level Bonus"',
  'Shadowdancer':
    'Require=' +
      '"features.Combat Reflexes",features.Dodge,features.Mobility,' +
      '"skills.Hide >= 10","skills.Move Silently >= 8",' +
      '"skills.Perform (Dance) >= 5" ' +
    'HitDie=d8 Attack=3/4 SkillPoints=6 Fortitude=1/3 Reflex=1/2 Will=1/3 ' +
    'Skills=' +
      'Balance,Bluff,"Decipher Script",Diplomacy,Disguise,"Escape Artist",' +
      'Hide,Jump,Listen,"Move Silently",Perform,Profession,Search,' +
      '"Sleight Of Hand",Spot,Tumble,"Use Rope" ' +
    'Features=' +
      '"1:Armor Proficiency (Light)",' +
      '"1:Weapon Proficiency (Club; Composite Shortbow; Dagger; Dart; Hand Crossbow; Heavy Crossbow; Light Crossbow; Mace; Morningstar; Punching Dagger; Quarterstaff; Rapier; Sap; Shortbow; Short Sword)",' +
      '"1:Hide In Plain Sight",2:Darkvision,2:Evasion,"2:Uncanny Dodge",' +
      '"3:Shadow Illusion","3:Summon Shadow","4:Shadow Jump",' +
      '"5:Defensive Roll","5:Improved Uncanny Dodge","7:Slippery Mind",' +
      '"10:Improved Evasion"',
  'Thaumaturgist':
    'Require=' +
      '"features.Spell Focus (Conjuration)",' +
      '"Sum \'^spells\\.Lesser Planar Ally\' >= 1" ' +
    'HitDie=d4 Attack=1/2 SkillPoints=2 Fortitude=1/3 Reflex=1/3 Will=1/2 ' +
    'Skills=' +
      'Concentration,Craft,Diplomacy,"Knowledge (Planes)",' +
      '"Knowledge (Religion)",Profession,"Sense Motive","Speak Language",' +
      'Spellcraft ' +
    'Features=' +
      '"1:Improved Ally","1:Caster Level Bonus","2:Augment Summoning",' +
      '"3:Extended Summoning","4:Contingent Conjuration","5:Planar Cohort"'
};
SRD35.DEITIES = {
  // SRD v3.5 defines no deities; they're in the Players Handbook.
  'None':''
};

SRD35.SAVE_BONUS_HALF = '2 + Math.floor(source / 2)';
SRD35.SAVE_BONUS_THIRD = 'Math.floor(source / 3)';

SRD35.STRENGTH_MAX_LOADS = [0,
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 115, 130, 150, 175, 200, 230, 260,
  300, 350, 400, 460, 520, 600, 700, 800, 920, 1040, 1200, 1400
];
// Mapping of medium character damage to large/small characters
SRD35.LARGE_DAMAGE = {
  'None':'None', 'd2':'d3', 'd3':'d4', 'd4':'d6', 'd6':'d8', 'd8':'2d6',
  'd10':'2d8', 'd12':'3d6', '2d4':'2d6', '2d6':'3d6', '2d8':'3d8', '2d10':'4d8'
};
SRD35.SMALL_DAMAGE = {
  'None':'None', 'd2':'1', 'd3':'d2', 'd4':'d3', 'd6':'d4', 'd8':'d6',
  'd10':'d8', 'd12':'d10', '2d4':'d6', '2d6':'d10', '2d8':'2d6', '2d10':'2d8'
};

// Abbreviations referenced in spell descriptions and feature notes
SRD35.ABBREVIATIONS = {
  'AC':'Armor Class',
  'HP':'Hit Points',
  'RL':'L40plus400',
  'RM':'L10plus100',
  'RS':'Ldiv2times5plus25'
};

/* Defines rules related to character abilities. */
SRD35.abilityRules = function(rules) {

  for(let ability in SRD35.ABILITIES) {
    ability = ability.toLowerCase();
    rules.defineChoice('notes', ability + ':%V (%1)');
    rules.defineRule
      (ability + 'Modifier', ability, '=', 'Math.floor((source - 10) / 2)');
    rules.defineRule(ability + '.1',
      ability + 'Modifier', '=', 'source>=0 ? "+" + source : source'
    );
  }
  rules.defineRule('loadLight', 'loadMax', '=', 'Math.floor(source / 3)');
  rules.defineRule
    ('loadMax', 'strength', '=', 'SRD35.STRENGTH_MAX_LOADS[source]');
  rules.defineRule('loadMedium', 'loadMax', '=', 'Math.floor(source * 2 / 3)');
  rules.defineRule('runSpeed',
    'speed', '=', null,
    'runSpeedMultiplier', '*', null
  );
  rules.defineRule('speed', 'baseSpeed', '=', null);

  rules.defineChoice('notes',
    'validationNotes.abilityMinimum:' +
      'Requires charisma >= 14||constitution >= 14||dexterity >= 14||' +
      'intelligence >= 14||strength >= 14||wisdom >= 14',
    'validationNotes.abilityModifierSum:Requires ability modifier sum >= 1'
  );

  rules.defineRule('validationNotes.abilityMinimum',
    'charisma', '=', 'source >= 14 ? 0 : -1',
    'constitution', '^', 'source >= 14 ? 0 : null',
    'dexterity', '^', 'source >= 14 ? 0 : null',
    'intelligence', '^', 'source >= 14 ? 0 : null',
    'strength', '^', 'source >= 14 ? 0 : null',
    'wisdom', '^', 'source >= 14 ? 0 : null'
  );
  rules.defineRule('validationNotes.abilityModifierSum',
    'charismaModifier', '=', 'source - 1',
    'constitutionModifier', '+', null,
    'dexterityModifier', '+', null,
    'intelligenceModifier', '+', null,
    'strengthModifier', '+', null,
    'wisdomModifier', '+', null,
    '', 'v', '0'
  );

};

/* Defines rules related to animal companions and familiars. */
SRD35.aideRules = function(rules, companions, familiars) {

  QuilvynUtils.checkAttrTable
    (companions, ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha', 'HD', 'AC', 'Attack', 'Dam', 'Size', 'Speed', 'Level']);
  QuilvynUtils.checkAttrTable
    (familiars, ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha', 'HD', 'AC', 'Attack', 'Dam', 'Size', 'Speed', 'Level']);

  for(let c in companions)
    rules.choiceRules(rules, 'Animal Companion', c, companions[c]);
  for(let f in familiars)
    rules.choiceRules(rules, 'Familiar', f, familiars[f]);

  rules.defineChoice('notes',
    'animalCompanionStats.Initiative:%S',
    'animalCompanionStats.Melee:%S %1%2%3%4',
    'animalCompanionStats.Save Fort:%S',
    'animalCompanionStats.Save Ref:%S',
    'animalCompanionStats.Save Will:%S',
    'familiarStats.Initiative:%S',
    'familiarStats.Melee:%S %1',
    'familiarStats.Save Fort:%S',
    'familiarStats.Save Ref:%S',
    'familiarStats.Save Will:%S'
  );

  let features = [
    '1:Bonus Tricks', '1:Link', '1:Share Spells', '3:Evasion (Companion)',
    '6:Devotion', '9:Multiattack', '15:Improved Evasion (Companion)'
  ];
  SRD35.featureListRules
    (rules, features, 'Animal Companion', 'companionMasterLevel', false);

  rules.defineRule('animalCompanionStats.AC',
    'companionMasterLevel', '+', 'Math.floor(source / 3) * 2',
    'companionACBoosts', '+', 'Math.floor(source)'
  );
  rules.defineRule('animalCompanionStats.Dex',
    'companionMasterLevel', '+', 'Math.floor(source / 3)'
  );
  rules.defineRule('animalCompanionStats.HD',
    'companionMasterLevel', '+', 'Math.floor(source / 3) * 2'
  );
  rules.defineRule
    ('animalCompanionStats.HP', 'companionHP', '=', 'Math.floor(source)');
  rules.defineRule('animalCompanionStats.Initiative',
    'animalCompanionStats.Dex', '=', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('animalCompanionStats.Melee',
    'companionBAB', '=', null,
    'animalCompanionStats.Size', '+',
      '{"C":-8, "G":-4, "H":-2, "L":-1, "S":1, "T":2, "D":4, "F":8}[source.charAt(0)]',
    'companionMaxDexOrStr', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('animalCompanionStats.Melee.2',
    'companionDamAdj1', '=', 'source == 0 ? "" : source >= 0 ? "+" + source : source'
  );
  // Default no second attack; overridden for specific animal companions
  rules.defineRule('animalCompanionStats.Melee.3',
    'animalCompanionStats.Melee', '?', null,
    "", '=', '""'
  );
  rules.defineRule('animalCompanionStats.Melee.4',
    'companionDamAdj2', '=', 'source == 0 ? "" : source >= 0 ? "+" + source : source',
    'animalCompanionStats.Melee.3', '=', 'source == "" ? "" : null'
  );
  rules.defineRule('animalCompanionStats.Save Fort',
    'animalCompanionStats.HD', '=', SRD35.SAVE_BONUS_HALF,
    'animalCompanionStats.Con', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('animalCompanionStats.Save Ref',
    'animalCompanionStats.HD', '=', SRD35.SAVE_BONUS_HALF,
    'animalCompanionStats.Dex', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('animalCompanionStats.Save Will',
    'animalCompanionStats.HD', '=', SRD35.SAVE_BONUS_THIRD,
    'animalCompanionStats.Wis', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('animalCompanionStats.SR',
    'animalCompanionFeatures.Spell Resistance (Companion)', '?', null,
    'companionNotes.spellResistance(Companion)', '=', null
  );
  rules.defineRule('animalCompanionStats.Str',
    'companionMasterLevel', '+', 'Math.floor(source / 3)'
  );
  rules.defineRule('animalCompanionStats.Tricks',
    'animalCompanionStats.Int', '=', 'source * 3',
    'companionMasterLevel', '+=', 'Math.floor((source + 3) / 3)'
  );
  rules.defineRule('companionACBoosts',
    'companionMasterLevel', '=', 'source / 6',
    'animalCompanionStats.Dex', '+', 'source % 2 == 0 ? 0.5 : 0'
  );
  rules.defineRule('companionBAB',
    'animalCompanionStats.HD', '=', 'Math.floor(source * 3 / 4)'
  );
  rules.defineRule('companionDamAdj1',
    'animalCompanionStats.Str', '=', 'Math.floor((source - 10) / 2)',
    'companionDamageSingleAttackBonus', '+', null
  );
  rules.defineRule('companionDamAdj2',
    'animalCompanionStats.Str', '=', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('companionDamageSingleAttackBonus',
    'animalCompanionStats.Melee.3', '?', 'source == ""',
    'animalCompanionStats.Str', '=', 'source<14 ? null : Math.floor((source-10)/4)'
  );
  rules.defineRule('companionHP',
    'animalCompanionStats.Con', '=', '4.5 + Math.floor((source - 10)/2)',
    'animalCompanionStats.HD', '*', null
  );
  rules.defineRule('companionMasterLevel', 'hasCompanion', '?', null);
  rules.defineRule('companionMaxDexOrStr',
    'animalCompanionStats.Dex', '=', null,
    'animalCompanionStats.Str', '^', null
  );

  features = [
    '1:Alertness (Companion)', '1:Evasion (Companion)',
    '1:Improved Evasion (Companion)', '1:Empathic Link', '1:Share Spells',
    '3:Deliver Touch Spells', '5:Speak With Master',
    '7:Speak With Animals Of Its Kind', '11:Spell Resistance (Companion)',
    '13:Scry On Familiar'
  ];
  SRD35.featureListRules
    (rules, features, 'Familiar', 'familiarMasterLevel', false);

  rules.defineRule('companionNotes.spellResistance(Companion)',
    'familiarMasterLevel', '=', 'source + 5'
  );
  rules.defineRule('familiarAttack',
    'familiarMasterLevel', '?', null,
    'baseAttack', '=', null
    // size and strength/dexterity modifier already included in animal stats
  );
  rules.defineRule('familiarBetterAttackModifier',
    'familiarStats.Str.1', '=', null,
    'familiarStats.Dex.1', '^', null
  );
  rules.defineRule('familiarEnhancement',
    'familiarCelestial', '=', '"Celestial"',
    'familiarFiendish', '=', '"Fiendish"'
  );
  rules.defineRule('familiarMasterLevel', 'hasFamiliar', '?', null);
  rules.defineRule('familiarStats.AC',
    'familiarMasterLevel', '+', 'Math.floor((source + 1) / 2)'
  );
  rules.defineRule('familiarStats.HD',
    'familiarMasterLevel', '?', null,
    'level', '^=', null
  );
  rules.defineRule('familiarStats.HP',
    'familiarMasterLevel', '?', null,
    'hitPoints', '=', 'Math.floor(source / 2)'
  );
  rules.defineRule('familiarStats.Initiative',
    'familiarStats.Dex', '=', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('familiarStats.Int',
    'familiarMasterLevel', '^', 'Math.floor((source + 11) / 2)'
  );
  rules.defineRule('familiarStats.Melee', 'familiarAttack', '=', null);
  rules.defineRule('familiarStats.Save Fort',
    'familiarMasterLevel', '?', null,
    'classFortitudeBonus', '=', 'Math.max(source, 2)',
    'familiarStats.Con', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('familiarStats.Save Ref',
    'familiarMasterLevel', '?', null,
    'classReflexBonus', '=', 'Math.max(source, 2)',
    'familiarStats.Dex', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('familiarStats.Save Will',
    'familiarMasterLevel', '?', null,
    'classWillBonus', '=', 'Math.max(source, 0)',
    'familiarStats.Wis', '+', 'Math.floor((source - 10) / 2)'
  );
  rules.defineRule('familiarStats.SR',
    'familiarFeatures.Spell Resistance (Companion)', '?', null,
    'companionNotes.spellResistance(Companion)', '=', null
  );
  rules.defineRule
    ('features.Celestial Familiar', 'familiarCelestial', '=', '1');
  rules.defineRule('features.Fiendish Familiar', 'familiarFiendish', '=', '1');

  QuilvynRules.prerequisiteRules
    (rules, 'validation', 'celestialFamiliar', 'familiarCelestial',
     'familiarMasterLevel >= 3');
  QuilvynRules.prerequisiteRules
    (rules, 'validation', 'fiendishFamiliar', 'familiarFiendish',
     'familiarMasterLevel >= 3');

  ['Cha', 'Con', 'Dex', 'Int', 'Str', 'Wis'].forEach(ability => {
    rules.defineChoice('notes',
      'animalCompanionStats.' + ability + ':%V (%1)',
      'familiarStats.' + ability + ':%V (%1)'
    );
    rules.defineRule('animalCompanionStats.' + ability + '.1',
      'animalCompanionStats.' + ability, '=', '(source>=10 ? "+" : "") + Math.floor((source - 10) / 2)'
    );
    rules.defineRule('familiarStats.' + ability + '.1',
      'familiarStats.' + ability, '=', '(source>=10 ? "+" : "") + Math.floor((source - 10) / 2)'
    );
  });

};

/* Defines rules related to combat. */
SRD35.combatRules = function(rules, armors, shields, weapons) {

  QuilvynUtils.checkAttrTable
    (armors, ['AC', 'Weight', 'Dex', 'Skill', 'Spell']);
  QuilvynUtils.checkAttrTable
    (shields, ['AC', 'Weight', 'Dex', 'Skill', 'Spell']);
  QuilvynUtils.checkAttrTable
    (weapons, ['Level', 'Category', 'Damage', 'Threat', 'Crit', 'Range', 'Properties']);

  for(let a in armors)
    rules.choiceRules(rules, 'Armor', a, armors[a]);
  for(let s in shields)
    rules.choiceRules(rules, 'Shield', s, shields[s]);
  for(let w in weapons) {
    rules.choiceRules(rules, 'Weapon', w, weapons[w]);
    let pattern = w.replace(/  */g, '\\s+');
    let prefix = w.charAt(0).toLowerCase() + w.substring(1).replaceAll(' ', '');
    rules.choiceRules(rules, 'Goody', w,
      // To avoid triggering additional weapons with a common suffix (e.g.,
      // "* punching dagger +2" also makes regular dagger +2), require that
      // weapon goodies with a trailing value have no preceding word or be
      // enclosed in parentheses.
      'Pattern="([-+]\\d+)\\s+' + pattern + '|(?:^\\W*|\\()' + pattern + '\\s+([-+]\\d+)" ' +
      'Effect=add ' +
      'Attribute=' + prefix + 'AttackModifier,' + prefix + 'DamageModifier ' +
      'Value="$1 || $2" ' +
      'Section=combat Note="%V Attack and damage"'
    );
    rules.choiceRules(rules, 'Goody', 'Masterwork ' + w,
      'Pattern="masterwork\\s+' + pattern + '" ' +
      'Effect=add ' +
      'Attribute=' + prefix + 'AttackModifier ' +
      'Section=combat Note="%V Attack"'
    );
  }

  rules.defineChoice('notes',
    'initiative:%S',
    'baseAttack:%S',
    'combatNotes.towerShieldPenalty:%V attacks',
    'combatNotes.unproficientArmorPenalty:%V attacks',
    'combatNotes.unproficientShieldPenalty:%V attacks',
    'meleeAttack:%S',
    'rangedAttack:%S',
    'damageReduction.-:%V/%N',
    'damageReduction.Magic:%V/%N',
    'magicNotes.arcaneSpellFailure:%V%',
    'save.Fortitude:%S',
    'save.Reflex:%S',
    'save.Will:%S',
    'skillNotes.unproficientArmorPenalty:%V movement skill checks',
    'skillNotes.unproficientShieldPenalty:%V movement skill checks'
  );

  rules.defineRule('abilityNotes.armorSpeedAdjustment',
    'armorWeight', '=', '"MediumHeavy".includes(source) ? -10 : null',
    'baseSpeed', '+', 'source==20 ? 5 : null'
  );
  rules.defineRule('armorClassArmorModifier',
    'armorClassArmorEnhancementModifier', '+', null
  );
  rules.defineRule('armorClassShieldModifier',
    'armorClassShieldEnhancementModifier', '+', null
  );
  rules.defineRule('armorClassNaturalArmorModifier',
    'armorClassNaturalArmorEnhancementModifier', '+=', null
  );
  rules.defineRule('armorClass',
    '', '=', '10',
    'armorClassArmorModifier', '+', null,
    'armorClassDeflectionModifier', '+', null,
    'armorClassDexterityModifier', '+', null,
    'armorClassDodgeModifier', '+', null,
    'armorClassInsightModifier', '+', null,
    'armorClassLuckModifier', '+', null,
    'armorClassNaturalArmorModifier', '+', null,
    'armorClassProfaneModifier', '+', null,
    'armorClassSacredModifier', '+', null,
    'armorClassShieldModifier', '+', null,
    'armorClassSizeModifier', '+', null,
    'combatNotes.armorClassModifiers', '+', 'null' // italics
  );
  rules.defineRule('armorClassFlatFooted',
    'armorClass', '=', null,
    'armorClassDexterityModifier', '+', 'source<=0 ? null : -source',
    'armorClassDodgeModifier', '+', '-source',
    // Uncanny Dodge undoes the subtraction of dexterity modifier
    'combatNotes.uncannyDodge', '+', 'dict.armorClassDexterityModifier<=0 ? null : dict.armorClassDexterityModifier'
  );
  rules.defineRule('armorClassTouch',
    'armorClass', '=', null,
    'armorClassArmorModifier', '+', '-source',
    'armorClassNaturalArmorModifier', '+', '-source',
    'armorClassShieldModifier', '+', '-source'
  );
  rules.defineRule('armorClassSizeModifier', '', '=', '0');
  rules.defineRule('attacksPerRound',
    'baseAttack', '=', 'Math.max(Math.floor((source + 4) / 5), 1)'
  );
  rules.defineRule('baseAttack', '', '=', '0');
  rules.defineRule('combatNotes.armorClassModifiers',
    'armorClassArmorModifier', '=', 'null',        // recomputation trigger
    'armorClassDeflectionModifier', '=', 'null',   // "
    'armorClassDexterityModifier', '=', 'null',    // "
    'armorClassDodgeModifier', '=', 'null',        // "
    'armorClassInsightModifier', '=', 'null',      // "
    'armorClassLuckModifier', '=', 'null',         // "
    'armorClassNaturalArmorModifier', '=', 'null', // "
    'armorClassProfaneModifier', '=', 'null',      // "
    'armorClassSacredModifier', '=', 'null',       // "
    'armorClassShieldModifier', '=', 'null',       // "
    'armorClassSizeModifier', '=',
      '[' +
        '"Armor: "+QuilvynUtils.signed(dict.armorClassArmorModifier||0),' +
        '"Deflection: "+QuilvynUtils.signed(dict.armorClassDeflectionModifier||0),' +
        '"Dexterity: "+QuilvynUtils.signed(dict.armorClassDexterityModifier||0),' +
        '"Dodge: "+QuilvynUtils.signed(dict.armorClassDodgeModifier||0),' +
        '"Insight: "+QuilvynUtils.signed(dict.armorClassInsightModifier||0),' +
        '"Luck: "+QuilvynUtils.signed(dict.armorClassLuckModifier||0),' +
        '"Natural Armor: "+QuilvynUtils.signed(dict.armorClassNaturalArmorModifier||0),' +
        '"Profane: "+QuilvynUtils.signed(dict.armorClassProfaneModifier||0),' +
        '"Sacred: "+QuilvynUtils.signed(dict.armorClassSacredModifier||0),' +
        '"Shield: "+QuilvynUtils.signed(dict.armorClassShieldModifier||0),' +
        '"Size: "+QuilvynUtils.signed(dict.armorClassSizeModifier||0)' +
      '].filter(x => !x.endsWith("+0")).join("; ")'
  );
  rules.defineRule('combatNotes.constitutionHitPointsAdjustment',
    'constitutionModifier', '=', null,
    'level', '*', null
  );
  rules.defineRule
    ('armorClassDexterityModifier', 'dexterityModifier', '=', null);
  rules.defineRule
    ('combatNotes.dexterityAttackAdjustment', 'dexterityModifier', '=', null);
  rules.defineRule
    ('combatNotes.strengthAttackAdjustment', 'strengthModifier', '=', null);
  rules.defineRule
    ('combatNotes.strengthDamageAdjustment', 'strengthModifier', '=', null);
  rules.defineRule('combatNotes.two-HandedWieldDamageAdjustment',
    'shield', '?', 'source == "None"',
    'combatNotes.strengthDamageAdjustment', '=', 'source < 0 ? null : Math.floor(source * 0.5)'
  );
  rules.defineRule('combatNotes.towerShieldPenalty',
    'shield', '=', 'source=="Tower" ? -2 : null'
  );
  rules.defineRule('combatNotes.unproficientArmorPenalty',
    'combatNotes.unproficientArmorPenalty.1', '?', 'source > 0',
    'armorSkill', '=', null
  );
  rules.defineRule('combatNotes.unproficientArmorPenalty.1',
    'armorWeight', '=', '{"Heavy":3, "Medium":2, "Light":1}[source] || 0',
    'highestArmorProficiency', '+', '{"Heavy":-3, "Medium":-2, "Light":-1}[source] || null'
  );
  rules.defineRule('combatNotes.unproficientShieldPenalty',
    'combatNotes.unproficientShieldPenalty.1', '?', 'source > 0',
    'shieldSkill', '=', null
  );
  rules.defineRule('combatNotes.unproficientShieldPenalty.1',
    'shieldWeight', '=', '{"Tower":4, "Heavy":3, "Medium":2, "Light":1}[source] || 0',
    'highestShieldProficiency', '+', '{"Tower":-4, "Heavy":-3, "Medium":-2, "Light":-1}[source] || null'
  );
  rules.defineRule('grappleAttack',
    'baseAttack', '=', null,
    'strengthModifier', '+', null,
    'features.Large', '+', '4',
    'features.Small', '+', '-4'
  );
  rules.defineRule('highestArmorProficiency',
    'armorProficiency.Light', '=', '"Light"',
    'armorProficiency.Medium', '=', '"Medium"',
    'armorProficiency.Heavy', '=', '"Heavy"'
  );
  rules.defineRule('highestShieldProficiency',
    'armorProficiency.Shield', '=', '"Heavy"',
    'armorProficiency.Tower Shield', '=', '"Tower"'
  );
  rules.defineRule('hitPoints',
    'combatNotes.constitutionHitPointsAdjustment', '+', null,
    'level', '^', null
  );
  rules.defineRule('initiative', 'dexterityModifier', '=', null);
  rules.defineRule('meleeAttack',
    'baseAttack', '=', null,
    'combatNotes.strengthAttackAdjustment', '+', null
  );
  rules.defineRule('rangedAttack',
    'baseAttack', '=', null,
    'combatNotes.dexterityAttackAdjustment', '+', null
  );
  rules.defineRule
    ('runSpeedMultiplier', 'armorWeight', '=', 'source=="Heavy" ? 3 : 4');
  rules.defineRule
    ('save.Fortitude', 'saveNotes.constitutionFortitudeAdjustment', '=', null);
  rules.defineRule
    ('save.Reflex', 'saveNotes.dexterityReflexAdjustment', '=', null);
  rules.defineRule('save.Will', 'saveNotes.wisdomWillAdjustment', '=', null);
  rules.defineRule('saveNotes.constitutionFortitudeAdjustment',
    'constitutionModifier', '=', null
  );
  rules.defineRule
    ('saveNotes.dexterityReflexAdjustment', 'dexterityModifier', '=', null);
  rules.defineRule
    ('saveNotes.wisdomWillAdjustment', 'wisdomModifier', '=', null);
  rules.defineRule('speed', 'abilityNotes.armorSpeedAdjustment', '+', null);
  rules.defineRule('weapons.Unarmed Strike', '', '=', '1');

};

/* Defines rules related to basic character identity. */
SRD35.identityRules = function(
  rules, alignments, classes, deities, races, prestigeClasses, npcClasses
) {

  if(arguments[7] != null) { // TODO: backwards compatibility - remove
    let paths = races;
    races = prestigeClasses;
    prestigeClasses = npcClasses;
    npcClasses = arguments[7];
    for(let p in paths)
      rules.choiceRules(rules, 'Path', p, paths[p]);
  }
  QuilvynUtils.checkAttrTable(alignments, []);
  QuilvynUtils.checkAttrTable
    (classes, ['Require', 'HitDie', 'Attack', 'SkillPoints', 'Fortitude', 'Reflex', 'Will', 'Skills', 'Features', 'Selectables', 'Languages', 'CasterLevelArcane', 'CasterLevelDivine', 'SpellAbility', 'SpellSlots', 'SpellsAvailable']);
  QuilvynUtils.checkAttrTable(deities, ['Alignment', 'Domain', 'Weapon']);
  QuilvynUtils.checkAttrTable
    (races, ['Require', 'Features', 'Selectables', 'Languages', 'Size', 'Speed']);
  QuilvynUtils.checkAttrTable
    (prestigeClasses, ['Require', 'HitDie', 'Attack', 'SkillPoints', 'Fortitude', 'Reflex', 'Will', 'Skills', 'Features', 'Selectables', 'Languages', 'CasterLevelArcane', 'CasterLevelDivine', 'SpellAbility', 'SpellSlots']);
  QuilvynUtils.checkAttrTable
    (npcClasses, ['Require', 'HitDie', 'Attack', 'SkillPoints', 'Fortitude', 'Reflex', 'Will', 'Skills', 'Features', 'Selectables', 'Languages', 'CasterLevelArcane', 'CasterLevelDivine', 'SpellAbility', 'SpellSlots']);

  for(let a in alignments)
    rules.choiceRules(rules, 'Alignment', a, alignments[a]);
  for(let c in classes)
    rules.choiceRules(rules, 'Class', c, classes[c]);
  if(prestigeClasses) {
    for(let c in prestigeClasses)
      rules.choiceRules(rules, 'Prestige', c, prestigeClasses[c]);
  }
  if(npcClasses) {
    for(let c in npcClasses)
      rules.choiceRules(rules, 'NPC', c, npcClasses[c]);
  }
  for(let d in deities)
    rules.choiceRules(rules, 'Deity', d, deities[d]);
  for(let r in races)
    rules.choiceRules(rules, 'Race', r, races[r]);

  rules.defineRule
    ('experienceNeeded', 'level', '=', '1000 * source * (source + 1) / 2');
  rules.defineRule('level',
    'experience', '=', 'Math.floor((1 + Math.sqrt(1 + source / 125)) / 2)'
  );
  rules.defineRule('casterLevel',
    'casterLevelArcane', '=', null,
    'casterLevelDivine', '+=', null
  );
  rules.defineRule('features.Large', 'size', '=', 'source=="Large" ? 1 : null');
  rules.defineRule('features.Small', 'size', '=', 'source=="Small" ? 1 : null');
  QuilvynRules.validAllocationRules
    (rules, 'level', 'level', 'Sum "^levels\\."');

};

/* Defines rules related to magic use. */
SRD35.magicRules = function(rules, schools, spells) {

  QuilvynUtils.checkAttrTable(schools, ['Features']);
  QuilvynUtils.checkAttrTable
    (spells, ['School', 'Level', 'Description', 'Liquid']);

  for(let s in schools)
    rules.choiceRules(rules, 'School', s, schools[s]);
  for(let s in spells)
    rules.choiceRules(rules, 'Spell', s, spells[s]);

};

/* Defines rules related to character aptitudes. */
SRD35.talentRules = function(
  rules, feats, features, goodies, languages, skills
) {

  let matchInfo;

  QuilvynUtils.checkAttrTable(feats, ['Require', 'Imply', 'Type']);
  QuilvynUtils.checkAttrTable
    (features, ['Section', 'Note', 'Spells', 'SpellAbility', 'SpellLevel']);
  QuilvynUtils.checkAttrTable
    (goodies, ['Pattern', 'Effect', 'Value', 'Attribute', 'Section', 'Note']);
  QuilvynUtils.checkAttrTable(languages, []);
  QuilvynUtils.checkAttrTable
    (skills, ['Ability', 'Untrained', 'Class', 'Synergy']);

  for(let g in goodies)
    rules.choiceRules(rules, 'Goody', g, goodies[g]);
  for(let l in languages)
    rules.choiceRules(rules, 'Language', l, languages[l]);
  for(let s in skills) {
    rules.choiceRules(rules, 'Skill', s, skills[s]);
    let pattern =
      s.replaceAll('(', '\\(').replaceAll(')', '\\)').replace(/\s+/, '\\b\\s*');
    rules.choiceRules(rules, 'Goody', s,
      'Pattern="([-+]\\d+).*\\s+' + pattern + '\\s+Skill|' + pattern + '\\s+skill\\s+([-+]\\d+)"' +
      'Effect=add ' +
      'Value="$1 || $2" ' +
      'Attribute="skillModifier.' + s + '" ' +
      'Section=skill Note="%V ' + s + '"'
    );
    rules.choiceRules(rules, 'Goody', s + ' Class Skill',
      'Pattern="' + pattern + '\\s+(?:is\\s+)?(?:a\\s+)?class\\s+skill" ' +
      'Effect=set ' +
      'Attribute="classSkills.' + s + '" ' +
      'Section=skill Note="' + s + ' is a class skill"'
    );
  }
  for(let f in feats) {
    if((matchInfo = f.match(/(%(\w+))/)) != null) {
      for(let c in rules.getChoices(matchInfo[2] + 's')) {
        rules.choiceRules
          (rules, 'Feat', f.replace(matchInfo[1], c), feats[f].replaceAll(matchInfo[1], c));
      }
    } else {
      rules.choiceRules(rules, 'Feat', f, feats[f]);
    }
  }
  for(let f in features) {
    if((matchInfo = f.match(/(%(\w+))/)) != null) {
      for(let c in rules.getChoices(matchInfo[2] + 's')) {
        rules.choiceRules
          (rules, 'Feature', f.replace(matchInfo[1], c), features[f].replaceAll(matchInfo[1], c));
      }
    } else {
      rules.choiceRules(rules, 'Feature', f, features[f]);
    }
  }

  rules.defineRule
    ('featCount.General', 'level', '=', '1 + Math.floor(source / 3)');
  rules.defineRule
    ('languageCount', 'skillNotes.intelligenceLanguageAdjustment', '+', null);
  rules.defineRule('maxAllowedSkillAllocation', 'level', '=', 'source + 3');
  rules.defineRule('maxActualSkillAllocation', /^skills\.[^.]*$/, '^=', null);
  rules.defineRule('skillNotes.intelligenceLanguageAdjustment',
    'intelligenceModifier', '=', 'Math.max(source, 0)'
  );
  rules.defineRule('skillNotes.intelligenceSkillPointsAdjustment',
    'intelligenceModifier', '=', null,
    'level', '*', 'source + 3'
  );
  rules.defineRule('skillPoints',
    '', '=', '0',
    'skillNotes.intelligenceSkillPointsAdjustment', '+', null,
    'level', '^', null
  );

  QuilvynRules.validAllocationRules
    (rules, 'feat', 'Sum "^featCount\\."', 'Sum "^feats\\."');
  QuilvynRules.validAllocationRules
    (rules, 'language', 'languageCount', 'Sum "^languages\\."');
  QuilvynRules.validAllocationRules
    (rules, 'selectableFeature', 'Sum "^selectableFeatureCount\\."', 'Sum "^selectableFeatures\\."');
  QuilvynRules.validAllocationRules
    (rules, 'skill', 'skillPoints', 'Sum "^skills\\.[^\\.]*$"');
  rules.defineChoice('notes',
    'validationNotes.skillMaximum:' +
      'Points allocated to one or more skills exceed maximum'
  );
  rules.defineRule('validationNotes.skillMaximum',
    'maxAllowedSkillAllocation', '=', null,
    'maxActualSkillAllocation', '+', '-source',
    '', 'v', '0'
  );

  // Fix up feature spells with variant caster level
  rules.defineRule
    ('casterLevels.FiendishSummoning', 'levels.Blackguard', '=', 'source * 2');

  // Define specific attributes for Stat Block character sheet format
  rules.defineRule
    ('alignmentAbbr', 'alignment', '=', 'source.replaceAll(/[a-z ]/g, "")');
  rules.defineRule('dodgeFeatures.0',
    'features.Dodge', '=', '1',
    'features.Mobility', '+=', '2',
    'features.Uncanny Dodge', '+=', '4'
  );
  rules.defineRule('dodgeFeatures',
    'dodgeFeatures.0', '=', 'source==0 ? null : (source & 1 ? ["Dodge"] : []).concat(source & 2 ? ["Mobility"] : []).concat(source & 4 ? ["Uncanny Dodge"] : []).join(", ")'
  );
  rules.defineRule('evasion', 'features.Evasion', '=', '"Evasion"');
  rules.defineRule('listen',
    'wisdomModifier', '=', '(source>=0 ? "+" : "") + source',
    'skillModifier.Listen', '=', '(source>=0 ? "+" : "") + source'
  );
  rules.defineRule('senseFeatures.0',
    'features.Darkvision', '=', '1',
    'features.Low-Light Vision', '+=', '2'
  );
  rules.defineRule('senseFeatures',
    'senseFeatures.0', '=', 'source==0 ? null : (source & 1 ? ["darkvision 60\'"] : []).concat(source & 2 ? ["low-light vision"] : []).join(", ")'
  );
  rules.defineRule('spot',
    'wisdomModifier', '=', '(source>=0 ? "+" : "") + source',
    'skillModifier.Spot', '=', '(source>=0 ? "+" : "") + source'
  );

};

/*
 * Adds #name# as a possible user #type# choice and parses #attrs# to add rules
 * related to selecting that choice.
 */
SRD35.choiceRules = function(rules, type, name, attrs) {
  if(type == 'Alignment')
    SRD35.alignmentRules(rules, name);
  else if(type == 'Animal Companion')
    SRD35.companionRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'Str'),
      QuilvynUtils.getAttrValue(attrs, 'Dex'),
      QuilvynUtils.getAttrValue(attrs, 'Con'),
      QuilvynUtils.getAttrValue(attrs, 'Int'),
      QuilvynUtils.getAttrValue(attrs, 'Wis'),
      QuilvynUtils.getAttrValue(attrs, 'Cha'),
      QuilvynUtils.getAttrValue(attrs, 'HD'),
      QuilvynUtils.getAttrValue(attrs, 'AC'),
      QuilvynUtils.getAttrValue(attrs, 'Attack'),
      QuilvynUtils.getAttrValueArray(attrs, 'Dam'),
      QuilvynUtils.getAttrValue(attrs, 'Size'),
      QuilvynUtils.getAttrValue(attrs, 'Speed'),
      QuilvynUtils.getAttrValue(attrs, 'Level')
    );
  else if(type == 'Armor')
    SRD35.armorRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'AC'),
      QuilvynUtils.getAttrValue(attrs, 'Weight'),
      QuilvynUtils.getAttrValue(attrs, 'Dex'),
      QuilvynUtils.getAttrValue(attrs, 'Skill'),
      QuilvynUtils.getAttrValue(attrs, 'Spell')
    );
  else if(type == 'Class' || type == 'Prestige' || type == 'NPC') {
    SRD35.classRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Require'),
      QuilvynUtils.getAttrValue(attrs, 'HitDie'),
      QuilvynUtils.getAttrValue(attrs, 'Attack'),
      QuilvynUtils.getAttrValue(attrs, 'SkillPoints'),
      QuilvynUtils.getAttrValue(attrs, 'Fortitude'),
      QuilvynUtils.getAttrValue(attrs, 'Reflex'),
      QuilvynUtils.getAttrValue(attrs, 'Will'),
      QuilvynUtils.getAttrValueArray(attrs, 'Skills'),
      QuilvynUtils.getAttrValueArray(attrs, 'Features'),
      QuilvynUtils.getAttrValueArray(attrs, 'Selectables'),
      QuilvynUtils.getAttrValueArray(attrs, 'Languages'),
      QuilvynUtils.getAttrValue(attrs, 'CasterLevelArcane'),
      QuilvynUtils.getAttrValue(attrs, 'CasterLevelDivine'),
      QuilvynUtils.getAttrValue(attrs, 'SpellAbility'),
      QuilvynUtils.getAttrValueArray(attrs, 'SpellSlots'),
      QuilvynUtils.getAttrValueArray(attrs, 'SpellsAvailable')
    );
    SRD35.classRulesExtra(rules, name);
    if(type == 'Prestige')
      rules.defineRule('levels.' + name, 'prestige.' + name, '=', null);
    else if(type == 'NPC')
      rules.defineRule('levels.' + name, 'npc.' + name, '=', null);
  } else if(type == 'Class Feature') {
    SRD35.classFeatureRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Require'),
      QuilvynUtils.getAttrValue(attrs, 'Class'),
      QuilvynUtils.getAttrValue(attrs, 'Level'),
      QuilvynUtils.getAttrValue(attrs, 'Selectable'),
      QuilvynUtils.getAttrValueArray(attrs, 'Replace')
    );
  } else if(type == 'Deity')
    SRD35.deityRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'Alignment'),
      QuilvynUtils.getAttrValueArray(attrs, 'Domain'),
      QuilvynUtils.getAttrValueArray(attrs, 'Weapon')
    );
  else if(type == 'Familiar')
    SRD35.familiarRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'Str'),
      QuilvynUtils.getAttrValue(attrs, 'Dex'),
      QuilvynUtils.getAttrValue(attrs, 'Con'),
      QuilvynUtils.getAttrValue(attrs, 'Int'),
      QuilvynUtils.getAttrValue(attrs, 'Wis'),
      QuilvynUtils.getAttrValue(attrs, 'Cha'),
      QuilvynUtils.getAttrValue(attrs, 'HD'),
      QuilvynUtils.getAttrValue(attrs, 'AC'),
      QuilvynUtils.getAttrValue(attrs, 'Attack'),
      QuilvynUtils.getAttrValueArray(attrs, 'Dam'),
      QuilvynUtils.getAttrValue(attrs, 'Size'),
      QuilvynUtils.getAttrValue(attrs, 'Speed'),
      QuilvynUtils.getAttrValue(attrs, 'Level')
    );
  else if(type == 'Feat') {
    SRD35.featRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Require'),
      QuilvynUtils.getAttrValueArray(attrs, 'Imply'),
      QuilvynUtils.getAttrValueArray(attrs, 'Type')
    );
    SRD35.featRulesExtra(rules, name);
  } else if(type == 'Feature')
    SRD35.featureRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Section'),
      QuilvynUtils.getAttrValueArray(attrs, 'Note'),
      QuilvynUtils.getAttrValueArray(attrs, 'Spells'),
      QuilvynUtils.getAttrValue(attrs, 'SpellAbility'),
      QuilvynUtils.getAttrValue(attrs, 'SpellLevel')
    );
  else if(type == 'Goody')
    SRD35.goodyRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'Pattern'),
      QuilvynUtils.getAttrValue(attrs, 'Effect'),
      QuilvynUtils.getAttrValue(attrs, 'Value'),
      QuilvynUtils.getAttrValueArray(attrs, 'Attribute'),
      QuilvynUtils.getAttrValueArray(attrs, 'Section'),
      QuilvynUtils.getAttrValueArray(attrs, 'Note')
    );
  else if(type == 'Language')
    SRD35.languageRules(rules, name);
  else if(type == 'Race') {
    SRD35.raceRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Require'),
      QuilvynUtils.getAttrValueArray(attrs, 'Features'),
      QuilvynUtils.getAttrValueArray(attrs, 'Selectables'),
      QuilvynUtils.getAttrValueArray(attrs, 'Languages'),
      QuilvynUtils.getAttrValue(attrs, 'Size'),
      QuilvynUtils.getAttrValue(attrs, 'Speed')
    );
    SRD35.raceRulesExtra(rules, name);
  } else if(type == 'Race Feature') {
    SRD35.raceFeatureRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Require'),
      QuilvynUtils.getAttrValue(attrs, 'Race'),
      QuilvynUtils.getAttrValue(attrs, 'Level'),
      QuilvynUtils.getAttrValue(attrs, 'Selectable'),
      QuilvynUtils.getAttrValueArray(attrs, 'Replace')
    );
  } else if(type == 'School')
    SRD35.schoolRules(rules, name,
      QuilvynUtils.getAttrValueArray(attrs, 'Features')
    );
  else if(type == 'Shield')
    SRD35.shieldRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'AC'),
      QuilvynUtils.getAttrValue(attrs, 'Weight'),
      QuilvynUtils.getAttrValue(attrs, 'Dex'),
      QuilvynUtils.getAttrValue(attrs, 'Skill'),
      QuilvynUtils.getAttrValue(attrs, 'Spell')
    );
  else if(type == 'Skill') {
    let untrained = QuilvynUtils.getAttrValue(attrs, 'Untrained');
    SRD35.skillRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'Ability'),
      untrained && !(untrained+'').match(/(^n|false)$/i),
      QuilvynUtils.getAttrValueArray(attrs, 'Class'),
      QuilvynUtils.getAttrValueArray(attrs, 'Synergy')
    );
    SRD35.skillRulesExtra(rules, name);
  } else if(type == 'Spell') {
    let description = QuilvynUtils.getAttrValue(attrs, 'Description');
    let groupLevels = QuilvynUtils.getAttrValueArray(attrs, 'Level');
    let liquids = QuilvynUtils.getAttrValueArray(attrs, 'Liquid');
    let school = QuilvynUtils.getAttrValue(attrs, 'School');
    let schoolAbbr = (school || 'Universal').substring(0, 4);
    groupLevels.forEach(gl => {
      let matchInfo = (gl + '').match(/^(\D+)(\d+)$/);
      if(!matchInfo) {
        console.log('Bad level "' + gl + '" for spell ' + name);
      } else {
        let group = matchInfo[1];
        let level = +matchInfo[2];
        let fullName = name + '(' + group + level + ' ' + schoolAbbr + ')';
        // If classes have already been processed, then domains will be listed
        // in Cleric selectable features; otherwise, look in SRD35.CLASSES
        let domainSpell =
          (rules.getChoices('selectableFeatures') != null &&
           ('Cleric - ' + group + ' Domain') in rules.getChoices('selectableFeatures')) ||
          SRD35.CLASSES.Cleric.includes(group + ' Domain');
        SRD35.spellRules
          (rules, fullName, school, group, level, description, domainSpell,
           liquids);
        rules.addChoice('spells', fullName, attrs);
      }
    });
  } else if(type == 'Weapon')
    SRD35.weaponRules(rules, name,
      QuilvynUtils.getAttrValue(attrs, 'Level'),
      QuilvynUtils.getAttrValue(attrs, 'Category'),
      QuilvynUtils.getAttrValue(attrs, 'Damage'),
      QuilvynUtils.getAttrValue(attrs, 'Threat'),
      QuilvynUtils.getAttrValue(attrs, 'Crit'),
      QuilvynUtils.getAttrValue(attrs, 'Range'),
      QuilvynUtils.getAttrValueArray(attrs, 'Properties')
    );
  else {
    console.log('Unknown choice type "' + type + '"');
    return;
  }
  if(type != 'Spell') {
    type = type == 'Class' ? 'levels' :
    (type.charAt(0).toLowerCase() + type.substring(1).replaceAll(' ','') + 's');
    rules.addChoice(type, name, attrs);
  }
};

/*
 * Removes #name# from the set of user #type# choices, reversing the effects of
 * choiceRules.
 */
SRD35.removeChoice = function(rules, type, name) {
  let group =
    type.charAt(0).toLowerCase() + type.substring(1).replaceAll(' ', '') + 's';
  let choices = rules.getChoices(group);
  if(!choices)
    return;
  let currentAttrs = choices[name];
  if(currentAttrs) {
    delete choices[name];
    // Q defines no way to delete rules outright; instead, we override with a
    // noop all rules that have the removed choice as their source
    if(type.match(/^(Armor|Deity|Shield)$/)) {
      // Remove this item from rules' cached item stats ...
      let stats = rules[type.toLowerCase() + 'Stats'];
      if(stats) {
        for(let s in stats)
          delete stats[s][name];
      }
      // ... and force a recomputation of associated rules
      let first = Object.keys(choices)[0];
      if(first)
        rules.choiceRules(rules, type, first, choices[first]);
    } else if(type.match(/^(Class|NPC|Prestige|Race)$/)) {
      let prefix =
        name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');
      let level = type == 'Race' ? prefix + 'Level' : ('levels.' + name);
      let targets = rules.allTargets(level);
      targets.forEach(x => {
        rules.defineRule(x, level, '=', 'null');
      });
    } else if(type.match(/^(Class|Race) Feature/)) {
      let base = QuilvynUtils.getAttrValue(currentAttrs, 'Class') ||
                 QuilvynUtils.getAttrValue(currentAttrs, 'Race');
      let prefix =
        base.charAt(0).toLowerCase() + base.substring(1).replaceAll(' ', '');
      let source =
        QuilvynUtils.getAttrValue(currentAttrs, 'Selectable') != null ?
          'selectableFeatures.' + base + ' - ' + name :
        type.includes('Class') ? 'levels.' + base : (prefix + 'Level');
      rules.defineRule(prefix + 'Features.' + name, source, '=', 'null');
    } else {
      let source =
        type.charAt(0).toLowerCase() + type.substring(1).replaceAll(' ', '') +
        (type.match(/^(Feat|Feature|Skill)$/) ? 's' : '') +
        '.' + name;
      let targets = rules.allTargets(source);
      targets.forEach(x => {
        rules.defineRule(x, source, '=', 'null');
      });
      delete rules.getChoices('notes')[group + '.' + name];
    }
  } else if(choices && type == 'Spell') {
    let notes = rules.getChoices('notes');
    let potions = rules.getChoices('potions');
    let scrolls = rules.getChoices('scrolls');
    QuilvynUtils.getKeys(choices, '^' + name + '\\(').forEach(s => {
      delete choices[s];
      delete notes['spells.' + s];
      if(potions) {
        delete potions[s.replace('(', ' Oil (')];
        delete potions[s.replace('(', ' Potion (')];
        delete notes['potions.' + s.replace('(', ' Oil (')];
        delete notes['potions.' + s.replace('(', ' Potion (')];
      }
      if(scrolls) {
        delete scrolls[s];
        delete notes['scrolls.' + s];
      }
    });
  }
  // If this choice overloaded a plugin-defined one (e.g., a homebrew Fighter
  // class), restore the plugin version
  let constantName = type.toUpperCase().replaceAll(' ', '_') + 'S';
  let plugins = rules.getPlugins();
  if(rules.plugin)
    plugins.push(rules.plugin);
  for(let i = 0; i < plugins.length; i++) {
    let p = plugins[i];
    if(p[constantName] &&
       name in p[constantName] &&
       p[constantName][name] != currentAttrs) {
      rules.choiceRules(rules, type, name, p[constantName][name]);
      break;
    }
  }
};

/* Defines in #rules# the rules associated with alignment #name#. */
SRD35.alignmentRules = function(rules, name) {
  if(!name) {
    console.log('Empty alignment name');
    return;
  }
  // No rules pertain to alignment
};

/*
 * Defines in #rules# the rules associated with armor #name#, which adds #ac#
 * to the character's armor class, requires a #weight# proficiency level to
 * use effectively, allows a maximum dex bonus to ac of #maxDex#, imposes
 * #skillPenalty# on specific skills and yields a #spellFail# percent chance of
 * arcane spell failure.
 */
SRD35.armorRules = function(
  rules, name, ac, weight, maxDex, skillPenalty, spellFail
) {

  if(!name) {
    console.log('Empty armor name');
    return;
  }
  if(typeof ac != 'number') {
    console.log('Bad ac "' + ac + '" for armor ' + name);
    return;
  }
  if(typeof weight != 'string' ||
     !weight.match(/^(none|light|medium|heavy)$/i)) {
    console.log('Bad weight "' + weight + '" for armor ' + name);
    return;
  }
  if(typeof maxDex != 'number') {
    console.log('Bad max dex "' + maxDex + '" for armor ' + name);
    return;
  }
  if(typeof skillPenalty != 'number') {
    console.log('Bad skill penalty "' + skillPenalty + '" for armor ' + name);
    return;
  }
  if(typeof spellFail != 'number') {
    console.log('Bad spell fail "' + spellFail + '" for armor ' + name);
    return;
  }

  if(rules.armorStats == null) {
    rules.armorStats = {
      ac:{},
      weight:{},
      dex:{},
      skill:{},
      spell:{}
    };
  }
  rules.armorStats.ac[name] = ac;
  rules.armorStats.weight[name] = weight;
  rules.armorStats.dex[name] = maxDex;
  rules.armorStats.skill[name] = skillPenalty;
  rules.armorStats.spell[name] = spellFail;

  rules.defineRule('armorClassArmorModifier',
    'armor', '=', QuilvynUtils.dictLit(rules.armorStats.ac) + '[source]'
  );
  rules.defineRule('armorDexterityMaximum',
    'armor', '=', QuilvynUtils.dictLit(rules.armorStats.dex) + '[source]'
  );
  rules.defineRule('armorSkill',
    'armor', '=', QuilvynUtils.dictLit(rules.armorStats.skill) + '[source]'
  );
  rules.defineRule('armorWeight',
    'armor', '=', QuilvynUtils.dictLit(rules.armorStats.weight) + '[source]'
  );
  rules.defineRule
    ('armorClassDexterityModifier', 'armorDexterityMaximum', 'v', null);
  rules.defineRule('magicNotes.arcaneSpellFailure',
    'casterLevelArcane', '?', null,
    'armor', '+=', QuilvynUtils.dictLit(rules.armorStats.spell) + '[source]'
  );
  rules.defineRule('skillNotes.armorSkillCheckPenalty',
    'armor', '=', QuilvynUtils.dictLit(rules.armorStats.skill) + '[source]',
    '', 'v', '0'
  );

};

/*
 * Defines in #rules# the rules associated with class #name#, which has the list
 * of hard prerequisites #requires#. The class grants #hitDie# (format [n]'d'n)
 * additional hit points and #skillPoints# additional skill points with each
 * level advance. #attack# is one of '1', '1/2', or '3/4', indicating the base
 * attack progression for the class; similarly, #saveFort#, #saveRef#, and
 * #saveWill# are each one of '1/2' or '1/3', indicating the saving throw
 * progressions. #skills# lists class skills for the class; see skillRules
 * for an alternate way these can be defined. #features# and #selectables# list
 * the fixed and selectable features acquired as the character advances in
 * class level, and #languages# lists any automatic languages for the class.
 * #casterLevelArcane# and #casterLevelDivine#, if specified, give the
 * Javascript expression for determining the caster level for the class; these
 * can incorporate a class level attribute (e.g., 'levels.Cleric') or the
 * character level attribute 'level'. If the class grants spell slots,
 * #spellAbility# names the ability for computing spell difficulty class,
 * #spellSlots# lists the number of spells per level per day granted, and
 * #spellsAvailable# lists the number of spells known at each level.
 */
SRD35.classRules = function(
  rules, name, requires, hitDie, attack, skillPoints, saveFort, saveRef,
  saveWill, skills, features, selectables, languages, casterLevelArcane,
  casterLevelDivine, spellAbility, spellSlots, spellsAvailable
) {

  if(!name) {
    console.log('Empty class name');
    return;
  }
  if(!Array.isArray(requires)) {
    console.log('Bad requires list "' + requires + '" for class ' + name);
    return;
  }
  if(!hitDie.match(/^(\d+)?d\d+$/)) {
    console.log('Bad hitDie "' + hitDie + '" for class ' + name);
    return;
  }
  if(!['1', '1/2', '3/4'].includes(attack + '')) {
    console.log('Bad attack "' + attack + '" for class ' + name);
    return;
  }
  if(typeof skillPoints != 'number') {
    console.log('Bad skillPoints "' + skillPoints + '" for class ' + name);
    return;
  }
  if(!['1/2', '1/3'].includes(saveFort)) {
    console.log('Bad saveFort "' + saveFort + '" for class ' + name);
    return;
  }
  if(!['1/2', '1/3'].includes(saveRef)) {
    console.log('Bad saveRef "' + saveRef + '" for class ' + name);
    return;
  }
  if(!['1/2', '1/3'].includes(saveWill)) {
    console.log('Bad saveWill "' + saveWill + '" for class ' + name);
    return;
  }
  if(!Array.isArray(skills)) {
    console.log('Bad skills list "' + skills + '" for class ' + name);
    return;
  }
  if(rules.getChoices('skills')) {
    skills.forEach(s => {
      if(!(s in rules.getChoices('skills')) &&
         QuilvynUtils.getKeys(rules.getChoices('skills')).filter(skill => skill.startsWith(s + ' (')).length == 0) {
        console.log('Bad skill "' + s + '" for class ' + name);
        // Warning only - not critical to definition
      }
    });
  }
  if(!Array.isArray(features)) {
    console.log('Bad features list "' + features + '" for class ' + name);
    return;
  }
  if(!Array.isArray(selectables)) {
    console.log('Bad selectables list "' + selectables + '" for class ' + name);
    return;
  }
  if(!Array.isArray(languages)) {
    console.log('Bad languages list "' + languages + '" for class ' + name);
    return;
  }
  if(rules.getChoices('languages')) {
    languages.forEach(l => {
      if(l != 'any' && !(l in rules.getChoices('languages'))) {
        console.log('Bad language "' + l + '" for class ' + name);
        // Warning only - not critical to definition
      }
    });
  }
  if(spellAbility) {
    spellAbility = spellAbility.toLowerCase();
    if(!(spellAbility.charAt(0).toUpperCase() + spellAbility.substring(1) in SRD35.ABILITIES)) {
      console.log('Bad spellAbility "' + spellAbility + '" for class ' + name);
      return;
    }
  }
  if(!Array.isArray(spellSlots)) {
    console.log('Bad spellSlots list "' + spellSlots + '" for class ' + name);
    return;
  }
  if(spellsAvailable == null)
    spellsAvailable = []; // TODO: backwards compatibility - remove
  if(!Array.isArray(spellsAvailable)) {
    console.log('Bad spellsAvailable list "' + spellsAvailable + '" for class ' + name);
    return;
  }
 
  let classLevel = 'levels.' + name;
  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');

  // Interpret values from the homebrew class entry widget
  if(casterLevelArcane == 'Arcane') {
    casterLevelArcane = classLevel;
    casterLevelDivine = null;
  } else if(casterLevelArcane == 'Divine') {
    casterLevelArcane = null;
    casterLevelDivine = classLevel;
  }

  if(requires.length > 0)
    QuilvynRules.prerequisiteRules
      (rules, 'validation', prefix + 'Class', classLevel, requires);

  rules.defineRule('baseAttack',
    classLevel, '+', attack == '1/2' ? 'Math.floor(source / 2)' :
                     attack == '3/4' ? 'Math.floor(source * 3 / 4)' :
                     'source'
  );

  let saves = {'Fortitude':saveFort, 'Reflex':saveRef, 'Will':saveWill};
  for(let s in saves) {
    rules.defineRule('class' + s + 'Bonus',
      classLevel, '+=', saves[s] == '1/2' ? SRD35.SAVE_BONUS_HALF :
                        SRD35.SAVE_BONUS_THIRD
    );
    rules.defineRule('save.' + s, 'class' + s + 'Bonus', '+', null);
  }

  rules.defineRule
    ('skillPoints', classLevel, '+', '(source + 3) * ' + skillPoints);

  skills.forEach(s => {
    rules.defineRule('classSkills.' + s, classLevel, '=', '1');
  });

  SRD35.featureListRules(rules, features, name, classLevel, false);
  SRD35.featureListRules(rules, selectables, name, classLevel, true);
  rules.defineSheetElement(name + ' Features', 'Feats+', null, '; ');
  rules.defineChoice('extras', prefix + 'Features');

  if(languages.length > 0) {
    rules.defineRule('languageCount', classLevel, '+', languages.length);
    languages.forEach(l => {
      if(l != 'any')
        rules.defineRule('languages.' + l, classLevel, '=', '1');
    });
  }

  if(spellSlots.length > 0) {

    let casterLevelExpr = casterLevelArcane || casterLevelDivine || classLevel;
    if(casterLevelExpr.match(new RegExp('\\b' + classLevel + '\\b', 'i'))) {
      rules.defineRule('casterLevels.' + name,
        classLevel, '=', casterLevelExpr.replace(new RegExp('\\b' + classLevel + '\\b', 'gi'), 'source'),
        'magicNotes.casterLevelBonus', '+', null
      );
    } else {
      rules.defineRule('casterLevels.' + name,
        classLevel, '?', null,
        'level', '=', casterLevelExpr.replace(new RegExp('\\blevel\\b', 'gi'), 'source'),
       'magicNotes.casterLevelBonus', '+', null
      );
    }
    if(casterLevelArcane) {
      rules.defineRule('casterLevelArcane', 'casterLevels.' + name, '+=', null);
      rules.defineRule('casterLevels.' + name,
        'magicNotes.arcaneCasterLevelBonus', '+', null
      );
      rules.defineRule('spellSlotLevel.' + name,
        'magicNotes.arcaneCasterLevelBonus', '+', null
      );
    }
    if(casterLevelDivine) {
      rules.defineRule('casterLevelDivine', 'casterLevels.' + name, '+=', null);
      rules.defineRule('casterLevels.' + name,
        'magicNotes.divineCasterLevelBonus', '+', null
      );
      rules.defineRule('spellSlotLevel.' + name,
        'magicNotes.divineCasterLevelBonus', '+', null
      );
    }

    rules.defineRule('spellSlotLevel.' + name,
      classLevel, '=', null,
      'magicNotes.casterLevelBonus', '+', null
    );
    QuilvynRules.spellSlotRules(rules, 'spellSlotLevel.' + name, spellSlots);

    for(let i = 0; i < spellSlots.length; i++) {
      let s = spellSlots[i];
      let matchInfo = s.match(/^(\D+)(\d):/);
      if(!matchInfo) {
        console.log('Bad format for spell slot "' + s + '"');
        continue;
      }
      let spellLevel = +matchInfo[2];
      let spellType = matchInfo[1];
      if(spellType != name)
        rules.defineRule
          ('casterLevels.' + spellType, 'casterLevels.' + name, '^=', null);
      rules.defineRule('spellDifficultyClass.' + spellType,
        'casterLevels.' + spellType, '?', null,
        spellAbility + 'Modifier', '=', '10 + source'
      );
      if(spellLevel > 0 && spellType != 'Domain') {
        let note = 'magicNotes.' + spellAbility + name + 'SpellSlotBonus';
        rules.defineChoice('notes', note + ':%1');
        rules.defineRule(note,
          'spellSlots.' + spellType + '1', '?', 'source != null',
          spellAbility + 'Modifier', '=', null,
          '', '^', '0'
        );
        let expr = 'source<1 ? null : ["Spell level " + ';
        for(let l = 1; l <= spellLevel; l++) {
          expr += '"' + spellType + l + '" + (source>' + (l + 3) + ' ? "x" + Math.floor((source + 4 - ' + l + ') / 4) : "")';
          if(l != spellLevel)
            expr += ', ';
        }
        expr += '].slice(0, source).join(", ")';
        rules.defineRule(note + '.1', note, '=', expr);
        rules.defineRule('spellSlots.' + spellType + spellLevel,
          note + '.1', '+', 'source.includes("' + spellType + spellLevel + '") ? source.match(/' + spellType + spellLevel + '(x(\\d+))?/)[2] || 1 : null'
        );
        rules.defineRule('spellSlots.' + spellType + '1',
          'magicNotes.newfoundArcana', '+', '1'
        );
        rules.defineRule('spellSlots.' + spellType + '2',
          'magicNotes.moreNewfoundArcana', '+', '1'
        );
      }
      // Replace caster level references in potion + scroll descriptions (see
      // spellRules) with the minimum needed to cast the spell.
      let casterLevelPat = new RegExp('casterLevels.' + spellType + '\\b', 'g');
      let itemLevelPat = new RegExp('\\([A-Za-z ]*' + spellLevel + ' ');
      let minLevel = +(s.match(/:\s*\d+@(\d+)/) || s.match(/:\s*(\d+)=/))[1];
      let formats = rules.getChoices('notes');
      for(let p in rules.getChoices('potions')) {
        if(formats['potions.' + p].match(casterLevelPat) &&
           p.match(itemLevelPat)) {
          formats['potions.' + p] =
            formats['potions.' + p].replaceAll(casterLevelPat, minLevel);
        }
      }
      for(let s in rules.getChoices('scrolls')) {
        if(formats['scrolls.' + s].match(casterLevelPat) &&
           s.match(itemLevelPat)) {
          formats['scrolls.' + s] =
            formats['scrolls.' + s].replaceAll(casterLevelPat, minLevel);
        }
      }
    }

  }

  if(spellsAvailable.length > 0)
    SRD35.spellsAvailableRules
      (rules, 'spellSlotLevel.' + name, spellsAvailable);

};

/*
 * Defines in #rules# the rules associated with class #name# that cannot be
 * derived directly from the attributes passed to classRules.
 */
SRD35.classRulesExtra = function(rules, name) {

  let classLevel = 'levels.' + name;

  if(name == 'Barbarian') {

    rules.defineRule('abilityNotes.fastMovement(Barbarian).1',
      'armorWeight', '?', 'source != "Heavy"',
      'abilityNotes.fastMovement(Barbarian)', '=', '10'
    );
    rules.defineRule('barbarianFeatures.Improved Uncanny Dodge',
      'barbarianFeatures.Uncanny Dodge', '?', null,
      'uncannyDodgeSources', '=', 'source >= 2 ? 1 : null'
    );
    rules.defineRule('combatNotes.damageReduction',
      classLevel, '^=', 'Math.floor((source - 4) / 3)'
    );
    rules.defineRule('combatNotes.improvedUncannyDodge',
      classLevel, '+=', null,
      '', '+', '4'
    );
    rules.defineRule('combatNotes.rage',
      'constitutionModifier', '=', '5 + source',
      'combatNotes.greaterRage', '+', '1',
      'combatNotes.mightyRage', '+', '1'
    );
    rules.defineRule
      ('damageReduction.-', 'combatNotes.damageReduction', '^=', null);
    rules.defineRule('saveNotes.trapSense',
      classLevel, '+=', 'Math.floor(source / 3)'
    );
    rules.defineRule
      ('speed', 'abilityNotes.fastMovement(Barbarian).1', '+', null);
    rules.defineRule
      ('uncannyDodgeSources', 'barbarianFeatures.Uncanny Dodge', '+=', '1');

  } else if(name == 'Bard') {

    rules.defineRule('skillNotes.bardicMusic', classLevel, '=', null);
    rules.defineRule('magicNotes.arcaneSpellFailure',
      'magicNotes.simpleSomatics.1', 'v', '0'
    );
    // Compute in simpleSomatics.1 so that note will show even if character is
    // wearing heavy armor
    rules.defineRule('magicNotes.simpleSomatics.1',
      'magicNotes.simpleSomatics', '?', null,
      'armorWeight', '=', '"MediumHeavy".includes(source) ? null : 1'
    );
    rules.defineRule('skillNotes.bardicKnowledge',
      classLevel, '=', null,
      'intelligenceModifier', '+', null,
      'skillNotes.knowledge(History)Synergy', '+', '2'
    );

  } else if(name == 'Cleric') {

    rules.defineRule('combatNotes.charismaTurningAdjustment',
      'turningLevel', '?', null,
      'charismaModifier', '=', null
    );
    rules.defineRule('combatNotes.turnUndead.1',
      'turningLevel', '=', null,
      'combatNotes.charismaTurningAdjustment', '+', null
    );
    rules.defineRule('combatNotes.turnUndead.2',
      'turningLevel', '=', 'source * 3 - 10',
      'combatNotes.charismaTurningAdjustment', '+', null
    );
    rules.defineRule('combatNotes.turnUndead.3',
      'turningLevel', '=', '3',
      'combatNotes.charismaTurningAdjustment', '+', null
    );
    rules.defineRule
      ('selectableFeatureCount.Cleric (Domain)', classLevel, '=', '2');
    rules.defineRule('turningLevel', classLevel, '+=', null);

    for(let s in rules.getChoices('selectableFeatures')) {
      if(s.match(/Cleric - .* Domain/)) {
        let domain = s.replace('Cleric - ', '').replace(' Domain', '');
        rules.defineRule('clericDomainLevels.' + domain,
          'clericFeatures.' + domain + ' Domain', '?', null,
          classLevel, '=', null
        );
        rules.defineRule('casterLevels.' + domain,
          'clericDomainLevels.' + domain, '^=', null
        );
        // Clerics w/no deity don't need to match deity domain
        rules.defineRule('validationNotes.cleric-' + domain.replaceAll(' ', '') + 'DomainSelectableFeature',
          'deity', '+', 'source == "None" ? 1 : null'
        );
      }
    }

  } else if(name == 'Druid') {

    rules.defineRule('companionMasterLevel', classLevel, '^=', null);
    rules.defineRule('skillNotes.wildEmpathy',
      classLevel, '+=', null,
      'charismaModifier', '+', null
    );

  } else if(name == 'Fighter') {

    // Set featCount.Fighter to 0; featureRules will auto-generate the
    // addition of featureNotes.bonusFeats(Fighter)
    rules.defineRule('featCount.Fighter', classLevel, '=', '0');
    rules.defineRule('featureNotes.bonusFeats(Fighter)',
      classLevel, '=', '1 + Math.floor(source / 2)'
    );

  } else if(name == 'Monk') {

    // Display the Fast Movement (Monk) note even when armored
    rules.defineRule('abilityNotes.fastMovement(Monk)',
      classLevel, '=', 'Math.floor(source / 3) * 10'
    );
    rules.defineRule('abilityNotes.fastMovement(Monk).1',
      'armor', '?', 'source == "None"',
      'abilityNotes.fastMovement(Monk)', '=', null
    );
    // N.B.: this untyped bonus applies to both flat-footed and touch
    rules.defineRule('armorClass', 'combatNotes.armorClassBonus.1', '+', null);
    // Display the Armor Class Bonus note even when armored
    rules.defineRule('combatNotes.armorClassBonus',
      classLevel, '=', 'Math.floor(source / 5)',
      'wisdomModifier', '+', 'source>0 ? source : null'
    );
    rules.defineRule('combatNotes.armorClassBonus.1',
      'armor', '?', 'source == "None"',
      'combatNotes.armorClassBonus', '=', null
    );
    // NOTE Our rule engine doesn't support modifying a value via indexing.
    // Here, we work around this limitation by defining rules that set global
    // values as a side effect, then use these values in our calculations.
    rules.defineRule('combatNotes.unarmedStrike',
      classLevel, '=',
        'SRD35.SMALL_DAMAGE["monk"] = ' +
        'SRD35.LARGE_DAMAGE["monk"] = ' +
        'source < 12 ? ("d" + (6 + Math.floor(source / 4) * 2)) : ' +
        '              ("2d" + (6 + Math.floor((source - 12) / 4) * 2))',
      'features.Small', '=', 'SRD35.SMALL_DAMAGE[SRD35.SMALL_DAMAGE["monk"]]',
      'features.Large', '=', 'SRD35.LARGE_DAMAGE[SRD35.LARGE_DAMAGE["monk"]]'
    );
    rules.defineRule
      ('damageReduction.Magic', 'combatNotes.perfectSelf', '^=', '10');
    rules.defineRule('featureNotes.bonusFeats(Monk)',
      classLevel, '=', 'source<2 ? 1 : source<6 ? 2 : 3'
    );
    rules.defineRule
      ('saveNotes.diamondSoul', classLevel, '=', '10 + source');
    rules.defineRule('selectableFeatureCount.Monk (Bonus Feats)',
      'featureNotes.bonusFeats(Monk)', '=', null
    );
    rules.defineRule('speed', 'abilityNotes.fastMovement(Monk).1', '+', null);
    rules.defineRule('spellResistance', 'saveNotes.diamondSoul', '^=', null);

  } else if(name == 'Paladin') {

    rules.defineRule('saveNotes.divineGrace', 'charismaModifier', '=', null);
    rules.defineRule('turningLevel',
      classLevel, '+=', 'source > 3 ? source - 3 : null'
    );

    // Use animal companion stats and features for Paladin's mount abilities
    let features = [
      '5:Evasion (Companion)', '5:Improved Evasion (Companion)', 
      '5:Empathic Link', '5:Share Saving Throws', '5:Share Spells',
      '8:Improved Speed', '11:Command Like Creatures',
      '15:Spell Resistance (Companion)'
    ];
    SRD35.featureListRules
      (rules, features, 'Animal Companion', 'mountMasterLevel', false);
    rules.defineRule('animalCompanionStats.AC',
      classLevel, '+', 'source<8 ? 4 : source<11 ? 6 : source<15 ? 8 : 10'
    );
    rules.defineRule('animalCompanionStats.HD',
      classLevel, '+', 'source<8 ? 2 : source<11 ? 4 : source<15 ? 6 : 8'
    );
    rules.defineRule('animalCompanionStats.Int',
      classLevel, '^', 'source<8 ? 6 : source<11 ? 7 : source<15 ? 8 : 9'
    );
    rules.defineRule('animalCompanionStats.Save Fort',
      'companionNotes.shareSavingThrows.1', '+', null
    );
    rules.defineRule('animalCompanionStats.Save Ref',
      'companionNotes.shareSavingThrows.2', '+', null
    );
    rules.defineRule('animalCompanionStats.Save Will',
      'companionNotes.shareSavingThrows.3', '+', null
    );
    rules.defineRule('animalCompanionStats.Str',
      classLevel, '+', 'source<8 ? 1 : source<11 ? 2 : source<15 ? 3 : 4'
    );
    rules.defineRule('companionNotes.spellResistance(Companion)',
      classLevel, '=', 'source + 5'
    );
    rules.defineRule('companionNotes.shareSavingThrows.1',
      'companionNotes.shareSavingThrows', '?', null,
      'classFortitudeBonus', '=', null,
      'animalCompanionStats.HD', '+', '-(' + SRD35.SAVE_BONUS_HALF + ')',
      '', '^', '0'
    );
    rules.defineRule('companionNotes.shareSavingThrows.2',
      'companionNotes.shareSavingThrows', '?', null,
      'classReflexBonus', '=', null,
      'animalCompanionStats.HD', '+', '-(' + SRD35.SAVE_BONUS_HALF + ')',
      '', '^', '0'
    );
    rules.defineRule('companionNotes.shareSavingThrows.3',
      'companionNotes.shareSavingThrows', '?', null,
      'classWillBonus', '=', null,
      'animalCompanionStats.HD', '+', '-(' + SRD35.SAVE_BONUS_THIRD + ')',
      '', '^', '0'
    );
    rules.defineRule('mountMasterLevel',
      'hasCompanion', '?', null,
      classLevel, '=', null
    );

  } else if(name == 'Ranger') {

    rules.defineRule('combatNotes.favoredEnemy',
      classLevel, '+=', '1 + Math.floor(source / 5)'
    );
    rules.defineRule('combatNotes.combatStyle(Archery).1',
      'armorWeight', '?', '!("MediumHeavy".includes(source))',
      'combatNotes.combatStyle(Archery)', '=', null
    );
    rules.defineRule('combatNotes.combatStyle(Two-WeaponCombat).1',
      'armorWeight', '?', '!("MediumHeavy".includes(source))',
      'combatNotes.combatStyle(Two-WeaponCombat)', '=', null
    );
    rules.defineRule('combatNotes.combatStyleMastery',
      'features.Combat Style (Archery)', '=', '"Improved Precise Shot"',
      'features.Combat Style (Two-Weapon Combat)', '=', '"Greater Two-Weapon Fighting"'
    );
    rules.defineRule('combatNotes.combatStyleMastery.1',
      'armorWeight', '?', '!("MediumHeavy".includes(source))',
      'combatNotes.combatStyleMastery', '=', null
    );
    rules.defineRule('combatNotes.improvedCombatStyle',
      'features.Combat Style (Archery)', '=', '"Manyshot"',
      'features.Combat Style (Two-Weapon Combat)', '=', '"Improved Two-Weapon Fighting"'
    );
    rules.defineRule('combatNotes.improvedCombatStyle.1',
      'armorWeight', '?', '!("MediumHeavy".includes(source))',
      'combatNotes.improvedCombatStyle', '=', null
    );
    rules.defineRule('companionMasterLevel',
      classLevel, '^=', 'source < 4 ? null : Math.floor(source / 2)'
    );
    rules.defineRule('features.Greater Two-Weapon Fighting',
      'combatNotes.combatStyleMastery.1', '=', 'source=="Greater Two-Weapon Fighting" ? 1 : null'
    );
    rules.defineRule('features.Improved Precise Shot',
      'combatNotes.combatStyleMastery.1', '=', 'source=="Improved Precise Shot" ? 1 : null'
    );
    rules.defineRule('features.Improved Two-Weapon Fighting',
      'combatNotes.improvedCombatStyle.1', '=', 'source=="Improved Two-Weapon Fighting" ? 1 : null'
    );
    rules.defineRule('features.Manyshot',
      'combatNotes.improvedCombatStyle.1', '=', 'source=="Manyshot" ? 1 : null'
    );
    rules.defineRule
      ('features.Rapid Shot', 'combatNotes.combatStyle(Archery).1', '=', '1');
    rules.defineRule('features.Two-Weapon Fighting',
      'combatNotes.combatStyle(Two-WeaponCombat)', '=', '1'
    );
    rules.defineRule('selectableFeatureCount.Ranger (Combat Style)',
      'featureNotes.combatStyle', '=', '1'
    );
    rules.defineRule('skillNotes.favoredEnemy',
      classLevel, '+=', '1 + Math.floor(source / 5)'
    );
    rules.defineRule('skillNotes.hideInPlainSight',
      'rangerFeatures.Hide In Plain Sight', '=', '"in natural terrain"'
    );
    rules.defineRule('skillNotes.wildEmpathy',
      classLevel, '+=', null,
      'charismaModifier', '+', null
    );

  } else if(name == 'Rogue') {

    rules.defineRule('combatNotes.improvedUncannyDodge',
      classLevel, '+=', null,
      '', '+', '4'
    );
    rules.defineRule('combatNotes.sneakAttack', 'sneakAttack', '=', null);
    rules.defineRule('featureNotes.specialAbility',
      classLevel, '=', 'Math.floor((source-7)/3)'
    );
    rules.defineRule('rogueFeatures.Improved Uncanny Dodge',
      'rogueFeatures.Uncanny Dodge', '?', null,
      'uncannyDodgeSources', '=', 'source >= 2 ? 1 : null'
    );
    rules.defineRule('saveNotes.trapSense',
      classLevel, '+=', 'Math.floor(source / 3)'
    );
    rules.defineRule('selectableFeatureCount.Rogue (Special Ability)',
      'featureNotes.specialAbility', '=', null
    );
    rules.defineRule('sneakAttack',
      classLevel, '+=', 'Math.floor((source + 1) / 2)'
    );
    rules.defineRule
      ('uncannyDodgeSources', 'rogueFeatures.Uncanny Dodge', '+=', '1');

  } else if(name == 'Sorcerer') {

    rules.defineRule('familiarMasterLevel', classLevel, '^=', null);

  } else if(name == 'Wizard') {

    rules.defineRule('familiarMasterLevel', classLevel, '^=', null);
    rules.defineRule('featCount.Wizard',
      'featureNotes.bonusFeats(Wizard)', '+=', null
    );
    rules.defineRule('featureNotes.bonusFeats(Wizard)',
      classLevel, '=', 'Math.floor(source / 5)'
    );
    rules.defineRule('selectableFeatureCount.Wizard (Specialization)',
      'featureNotes.schoolSpecialization', '=', '1'
    );
    for(let s in rules.getChoices('schools')) {
      rules.defineRule('featureNotes.schoolOpposition',
        'wizardFeatures.School Specialization (' + s + ')', '=',
          s == 'Divination' ? '1' : '2'
      );
    }
    rules.defineRule('selectableFeatureCount.Wizard (Opposition)',
      'featureNotes.schoolOpposition', '=', null
    );

  } else if(name == 'Arcane Trickster') {

    rules.defineRule('combatNotes.sneakAttack', 'sneakAttack', '=', null);
    rules.defineRule
      ('magicNotes.arcaneCasterLevelBonus', classLevel, '+=', null);
    rules.defineRule('sneakAttack',
      classLevel, '+=', 'Math.floor(source / 2)'
    );

  } else if(name == 'Archmage') {

    let allSpells = rules.getChoices('spells');
    let matchInfo;
    for(let s in allSpells) {
      if((matchInfo = s.match(/\(\w+5 (\w+)\)/)) != null) {
        let school = matchInfo[1];
        rules.defineRule
          ('level5' + school + 'Spells', 'spells.' + s, '+=', '1');
        rules.defineRule
          ('level5SpellSchools', 'level5' + school + 'Spells', '+=', '1');
      }
    }

    rules.defineRule('featureNotes.highArcana', classLevel, '=', null);
    rules.defineRule
      ('magicNotes.arcaneCasterLevelBonus', classLevel, '+=', null);
    rules.defineRule
      ('magicNotes.spellPower', 'archmageFeatures.Spell Power', '+=', null);
    rules.defineRule('selectableFeatureCount.Archmage (High Arcana)',
      'featureNotes.highArcana', '+=', null
    );
    rules.defineRule
     ('spellEffectsCasterLevelBonus.all', 'magicNotes.spellPower', '+=', null);

    rules.defineRule('spellSlots.S5',
      'archmageFeatures.Spell Power', '+', '-source',
      'archmageFeatures.Spell-Like Ability', '+', '-source'
    );
    rules.defineRule('spellSlots.W5',
      'archmageFeatures.Spell Power', '+', '-source',
      'archmageFeatures.Spell-Like Ability', '+', '-source'
    );
    rules.defineRule
      ('spellSlots.S6', 'archmageFeatures.Mastery Of Shaping', '+', '-source');
    rules.defineRule
      ('spellSlots.W6', 'archmageFeatures.Mastery Of Shaping', '+', '-source');
    rules.defineRule('spellSlots.S7',
      'archmageFeatures.Arcane Reach', '+', '-source',
      'archmageFeatures.Mastery Of Counterspelling', '+', '-source'
    );
    rules.defineRule('spellSlots.W7',
      'archmageFeatures.Arcane Reach', '+', '-source',
      'archmageFeatures.Mastery Of Counterspelling', '+', '-source'
    );
    rules.defineRule
      ('spellSlots.S8', 'archmageFeatures.Mastery Of Elements', '+', '-source');
    rules.defineRule
      ('spellSlots.W8', 'archmageFeatures.Mastery Of Elements', '+', '-source');
    rules.defineRule
      ('spellSlots.S9', 'archmageFeatures.Arcane Fire', '+', '-source');
    rules.defineRule
      ('spellSlots.W9', 'archmageFeatures.Arcane Fire', '+', '-source');

  } else if(name == 'Assassin') {

    rules.defineRule('combatNotes.sneakAttack', 'sneakAttack', '=', null);
    rules.defineRule('assassinFeatures.Improved Uncanny Dodge',
      'assassinFeatures.Uncanny Dodge', '?', null,
      'uncannyDodgeSources', '=', 'source >= 2 ? 1 : null'
    );
    rules.defineRule('combatNotes.improvedUncannyDodge',
      classLevel, '+=', 'source >= 2 ? source : null',
      '', '+', '4'
    );
    rules.defineRule
      ('uncannyDodgeSources', 'assassinFeatures.Uncanny Dodge', '+=', '1');
    rules.defineRule('skillNotes.hideInPlainSight',
      'assassinFeatures.Hide In Plain Sight', '=', '"within 10\' of shadows"'
    );
    rules.defineRule('sneakAttack',
      classLevel, '+=', 'Math.floor((source + 1) / 2)'
    );

  } else if(name == 'Blackguard') {

    rules.defineRule
      ('combatNotes.commandUndead', classLevel, '=', 'source - 2');
    rules.defineRule('combatNotes.smiteGood',
      classLevel, '+=', '1 + Math.floor(source/5)'
    );
    rules.defineRule('combatNotes.smiteGood.1',
      'features.Smite Good', '?', null,
      'charismaModifier', '=', 'Math.max(source, 0)'
    );
    rules.defineRule('combatNotes.smiteGood.2',
      'features.Smite Good', '?', null,
      classLevel, '+=', null
    );
    rules.defineRule('combatNotes.sneakAttack', 'sneakAttack', '=', null);
    rules.defineRule
      ('features.Turn Undead', 'features.Command Undead', '=', '1');
    rules.defineRule('saveNotes.darkBlessing',
      'charismaModifier', '=', 'Math.max(source, 0)'
    );
    rules.defineRule('turningLevel', 'combatNotes.commandUndead', '+=', null);
    // Fallen paladin features
    rules.defineRule('blackguardFeatures.Lay On Hands (Blackguard)',
      'levels.Paladin', '?', 'source >= 3'
    );
    rules.defineRule('blackguardFeatures.Fiendish Summoning',
      'levels.Paladin', '?', 'source >= 7'
    );
    rules.defineRule('blackguardFeatures.Undead Companion',
      'levels.Paladin', '?', 'source >= 9'
    );
    rules.defineRule('combatNotes.smiteGood',
      'levels.Paladin', '+=', 'source >= 9 ? 3 : source >= 5 ? 2 : 1'
    );
    rules.defineRule('sneakAttack',
      classLevel, '+=', 'source<4 ? null : Math.floor((source-1)/3)'
    );
    // NOTE: Minor bug: this will also effect the Sneak Attack feature of
    // some unlikely combinations, e.g., rogue/paladin
    rules.defineRule('sneakAttack',
      'levels.Paladin', '+', 'source >= 5 ? 1 : null'
    );

    // Use animal companion stats and features for fiendish servant abilities
    let features = [
      '5:Evasion (Companion)', '5:Improved Evasion (Companion)', 
      '5:Empathic Link', '5:Share Saving Throws', '5:Share Spells',
      '13:Speak With Master', '16:Blood Bond', '19:Spell Resistance (Companion)'
    ];
    SRD35.featureListRules
      (rules, features, 'Animal Companion', 'fiendishServantMasterLevel', false);
    rules.defineRule('animalCompanionStats.AC',
      'fiendishServantMasterLevel', '+',
      'Math.max(Math.floor((source - 10) / 3) * 2 + 1, 1)'
    );
    rules.defineRule('animalCompanionStats.HD',
      'fiendishServantMasterLevel', '+',
      'Math.max(Math.floor((source - 7) / 3) * 2, 2)'
    );
    rules.defineRule('animalCompanionStats.Int',
      'fiendishServantMasterLevel', '^',
      'Math.max(Math.floor((source - 7) / 3) + 5, 6)'
    );
    rules.defineRule('animalCompanionStats.Str',
      'fiendishServantMasterLevel', '+',
      'Math.max(Math.floor((source - 7) / 3), 1)'
    );
    rules.defineRule('companionNotes.spellResistance(Companion)',
      'fiendishServantMasterLevel', '=', null
    );
    rules.defineRule('fiendishServantMasterLevel',
      'hasCompanion', '?', null,
      classLevel, '?', 'source < 5 ? null : source',
      'level', '=', null
    );

  } else if(name == 'Dragon Disciple') {

    rules.defineRule('combatNotes.naturalArmorIncrease',
      classLevel, '+=', 'Math.floor((source + 2) / 3)'
    );
    // Natural armor bonuses don't normally stack. However, the text for the
    // Natural Armor Increase feature states that it gives "an increase to the
    // character’s existing natural armor"--a rephrase of "it stacks"--so
    // override the ^= rule generated by featureRules.
    rules.defineRule('armorClassNaturalArmorModifier',
      'combatNotes.naturalArmorIncrease', '+=', null
    );
    rules.defineRule
      ('constitution', 'levels.Dragon Disciple', '+', 'source>=6 ? 2 : null');
    rules.defineRule
      ('features.Darkvision', 'featureNotes.dragonApotheosis', '=', '1');
    rules.defineRule
      ('features.Low-Light Vision', 'featureNotes.dragonApotheosis', '=', '1');
    rules.defineRule
      ('intelligence', 'levels.Dragon Disciple', '+', 'source>=8 ? 2 : null');
    rules.defineRule('magicNotes.bonusSpells',
      classLevel, '+=',
        'source - (source == 10 ? 3 : source >= 7 ? 2 : source >= 3 ? 1 : 0)'
    );
    rules.defineRule('skillNotes.blindsense',
      classLevel, '^=', 'source<5? null : source<10 ? 30 : 60'
    );
    rules.defineRule('strength',
      'abilityNotes.abilityBoost', '+', 'null', // italics
      'levels.Dragon Disciple', '+', 'source>=4 ? 4 : source>=2 ? 2 : null'
    );
    SRD35.weaponRules
      (rules, 'Bite', 'Unarmed', 'Unarmed', 'd6', 20, 2, null, []);
    SRD35.weaponRules
      (rules, 'Claw', 'Unarmed', 'Unarmed', 'd4', 20, 2, null, []);
    rules.defineRule('weapons.Bite', 'combatNotes.clawsAndBite', '=', '1');
    rules.defineRule('weapons.Claw', 'combatNotes.clawsAndBite', '=', '1');

  } else if(name == 'Duelist') {

    rules.defineRule
      ('combatNotes.improvedReaction', classLevel, '+=', 'source < 8 ? 2 : 4');
    rules.defineRule('saveNotes.grace.1',
      'armor', '?', 'source == "None"',
      'shield', '?', 'source == "None"',
      'saveNotes.grace', '=', '2'
    );
    rules.defineRule('save.Reflex', 'saveNotes.grace.1', '+', null);

  } else if(name == 'Dwarven Defender') {

    rules.defineRule('combatNotes.armorClassBonus(DwarvenDefender)',
      classLevel, '+=', 'Math.floor((source + 2) / 3)'
    );
    rules.defineRule('combatNotes.damageReduction',
      classLevel, '^=', 'source<6 ? null : source<10 ? 3 : 6'
    );
    rules.defineRule
      ('damageReduction.-', 'combatNotes.damageReduction', '^=', null);
    rules.defineRule('saveNotes.trapSense',
      classLevel, '+=', 'Math.floor(source / 4)'
    );
    rules.defineRule('dwarvenDefenderFeatures.Improved Uncanny Dodge',
      'dwarvenDefenderFeatures.Uncanny Dodge', '?', null,
      'uncannyDodgeSources', '=', 'source >= 2 ? 1 : null'
    );
    rules.defineRule('combatNotes.improvedUncannyDodge',
      classLevel, '+=', 'source >= 2 ? source : null',
      '', '+', '4'
    );
    rules.defineRule('uncannyDodgeSources',
      'dwarvenDefenderFeatures.Uncanny Dodge', '+=', '1'
    );

  } else if(name == 'Eldritch Knight') {

    // Set featCount.Fighter to 0; featureRules will auto-generate the
    // addition of featureNotes.bonusFeat(EldritchKnight)
    rules.defineRule('featCount.Fighter', classLevel, '+=', '0');
    rules.defineRule('magicNotes.arcaneCasterLevelBonus',
      classLevel, '+=', 'source - 1'
    );
 
  } else if(name == 'Hierophant') {

    rules.defineRule('combatNotes.turnUndead.1',
      'combatNotes.masteryOfEnergy', '+', '4'
    );
    rules.defineRule('combatNotes.turnUndead.2',
      'combatNotes.masteryOfEnergy', '+', '4'
    );
    rules.defineRule('magicNotes.divinePowerBonus', classLevel, '+=', null);
    rules.defineRule
      ('magicNotes.spellPower', 'hierophantFeatures.Spell Power', '+=', null);
    rules.defineRule('featureNotes.specialAbility(Hierophant)',
      classLevel, '=', null
    );
    rules.defineRule('selectableFeatureCount.Hierophant (Special Ability)',
      'featureNotes.specialAbility(Hierophant)', '=', null
    );
    rules.defineRule('spellEffectsCasterLevelBonus.all',
      'magicNotes.divinePowerBonus', '+=', null,
      'magicNotes.spellPower', '+=', null
    );

  } else if(name == 'Horizon Walker') {

    rules.defineRule('featureNotes.terrainMastery', classLevel, '+=', null);
    rules.defineRule('features.Darkvision',
      'features.Terrain Mastery (Underground)', '=', '1'
    );
    rules.defineRule('features.Tremorsense',
      'featureNotes.terrainMastery(Cavernous)', '=', '1'
    );
    rules.defineRule
      ('resistance.Cold', 'saveNotes.terrainMastery(Cold)', '^=', '20');
    rules.defineRule
      ('resistance.Fire', 'saveNotes.terrainMastery(Fiery)', '^=', '20');
    rules.defineRule('selectableFeatureCount.Horizon Walker (Terrain Mastery)',
      'featureNotes.terrainMastery', '+=', null
    );

  } else if(name == 'Loremaster') {

    rules.defineRule('casterLevelArcane', classLevel, '+=', null);
    rules.defineRule('featureNotes.secret',
      classLevel, '=', 'Math.floor((source + 1) / 2)'
    );
    rules.defineRule('loremasterLevelPlusInt',
      classLevel, '=', null,
      'intelligenceModifier', '+', null
    );
    rules.defineRule
      ('magicNotes.casterLevelBonus', classLevel, '+=', null);
    rules.defineRule('selectableFeatureCount.Loremaster (Secret)',
      'featureNotes.secret', '+=', null
    );
    rules.defineRule('skillNotes.bonusLanguages',
      classLevel, '+=', 'Math.floor(source / 4)'
    );
    rules.defineRule('skillNotes.lore',
      classLevel, '=', null,
      'intelligenceModifier', '+', null,
      'skillNotes.knowledge(History)Synergy', '+', '2'
    );
    rules.defineRule('sumWizardFeats',
      'sumItemCreationFeats', '+=', null,
      'sumMetamagicFeats', '+=', null
    );

  } else if(name == 'Mystic Theurge') {

    rules.defineRule('magicNotes.arcaneCasterLevelBonus',
      classLevel, '+=', null
    );
    rules.defineRule('magicNotes.divineCasterLevelBonus',
      classLevel, '+=', null
    );

  } else if(name == 'Shadowdancer') {

    rules.defineRule('combatNotes.improvedUncannyDodge',
      classLevel, '+=', 'source >= 2 ? source : null',
      '', '+', '4'
    );
    rules.defineRule('magicNotes.shadowJump',
      classLevel, '=', 'source<6 ? 20 : source<8 ? 40 : source<10 ? 80 : 160'
    );
    rules.defineRule('shadowdancerFeatures.Improved Uncanny Dodge',
      'shadowdancerFeatures.Uncanny Dodge', '?', null,
      'uncannyDodgeSources', '=', 'source >= 2 ? 1 : null'
    );
    rules.defineRule('skillNotes.hideInPlainSight',
      'shadowdancerFeatures.Hide In Plain Sight', '=', '"within 10\' of shadows"'
    );
    rules.defineRule
      ('uncannyDodgeSources', 'shadowdancerFeatures.Uncanny Dodge', '+=', '1');

  } else if(name == 'Thaumaturgist') {

    rules.defineRule
      ('magicNotes.casterLevelBonus', classLevel, '+=', null);

  } else if(name == 'Adept') {

    rules.defineRule('familiarMasterLevel', classLevel, '^=', null);

  }

};

/*
 * Defines in #rules# the rules required to give feature #name# to class
 * #className# at level #level#. #selectable# gives the category if this feature
 * is selectable; it is otherwise null. #require# lists any hard prerequisites
 * for the feature, and #replace# lists any class features that this new one
 * replaces.
 */
SRD35.classFeatureRules = function(
  rules, name, require, className, level, selectable, replace
) {

  if(!name) {
    console.log('Empty class feature name');
    return;
  }
  if(!Array.isArray(require)) {
    console.log('Bad require list "' + require + '" for class feature ' + name);
    return;
  }
  if(!(className in rules.getChoices('levels')) &&
     !(className in rules.getChoices('nPCs')) &&
     !(className in rules.getChoices('prestiges'))) {
    console.log('Bad class "' + className + '" for class feature ' + name);
    return;
  }
  if(typeof level != 'number') {
    console.log('Bad level "' + level + '" for class feature ' + name);
    return;
  }
  if(selectable && typeof selectable != 'string') {
    console.log('Bad selectable "' + selectable + '" for class feature ' + name);
    return;
  }
  if(!Array.isArray(replace)) {
    console.log('Bad replace list "' + replace + '" for class feature ' + name);
    return;
  }

  let classLevel = 'levels.' + className;
  let featureSpec = level + ':' + name;
  let prefix =
    className.charAt(0).toLowerCase() + className.substring(1).replaceAll(' ', '');
  if(selectable)
    featureSpec += ':' + selectable;
  if(require.length > 0)
    featureSpec = require.join('/') + ' ? ' + featureSpec;
  SRD35.featureListRules
    (rules, [featureSpec], className, classLevel, selectable ? true : false);
  if(selectable) {
    let countVar =
      'selectableFeatureCount.' + className + ' (' + selectable + ')';
    if(!rules.getSources(countVar))
      rules.defineRule(countVar,
        classLevel, '=', level>1 ? 'source>=' + level + ' ? 1 : null' : '1'
      );
  }
  replace.forEach(f => {
    let hasVar = 'has' + f.replaceAll(' ', '');
    rules.defineRule(prefix + 'Features.' + f, hasVar, '?', 'source==1');
    rules.defineRule(hasVar,
      classLevel, '=', '1',
      prefix + 'Features.' + name, '=', '0'
    );
  });
  // Need to calculate caster level for new domains, to be used in spells
  if(className == 'Cleric' && selectable == 'Domain') {
    let domain = name.replace(' Domain', '');
    rules.defineRule('clericDomainLevels.' + domain,
      'clericFeatures.' + domain + ' Domain', '?', null,
      'levels.Cleric', '=', null
    );
    rules.defineRule('casterLevels.' + domain,
      'clericDomainLevels.' + domain, '^=', null
    );
    // Clerics w/no deity don't need to match deity domain
    rules.defineRule('validationNotes.cleric-' + domain + 'DomainSelectableFeature',
      'deity', '+', 'source == "None" ? 1 : null'
    );
  }

};

/*
 * Defines in #rules# the rules associated with animal companion #name#, which
 * has abilities #str#, #dex#, #con#, #intel#, #wis#, and #cha#, hit dice #hd#,
 * and armor class #ac#. The companion has attack bonus #attack#, does
 * #damage# damage, moves at #speed# (which can be a fly or swim speed for
 * creatures who normally use that form of movement) and is size #size#. If
 * specified, #level# indicates the minimum master level the character needs to
 * have this animal as a companion.
 */
SRD35.companionRules = function(
  rules, name, str, dex, con, intel, wis, cha, hd, ac, attack, damage, size,
  speed, level
) {

  if(!name) {
    console.log('Empty companion name');
    return;
  }
  if(typeof str != 'number') {
    console.log('Bad str "' + str + '" for companion ' + name);
    return;
  }
  if(typeof dex != 'number') {
    console.log('Bad dex "' + dex + '" for companion ' + name);
    return;
  }
  if(typeof con != 'number') {
    console.log('Bad con "' + con + '" for companion ' + name);
    return;
  }
  if(typeof intel != 'number') {
    console.log('Bad intel "' + intel + '" for companion ' + name);
    return;
  }
  if(typeof wis != 'number') {
    console.log('Bad wis "' + wis + '" for companion ' + name);
    return;
  }
  if(typeof cha != 'number') {
    console.log('Bad cha "' + cha + '" for companion ' + name);
    return;
  }
  if(typeof hd != 'number') {
    console.log('Bad hd "' + hd + '" for companion ' + name);
    return;
  }
  if(typeof ac != 'number') {
    console.log('Bad ac "' + ac + '" for companion ' + name);
    return;
  }
  if(typeof attack != 'number') {
    console.log('Bad attack "' + attack + '" for companion ' + name);
    return;
  }
  if(!(damage + '').match(/^(\d+@)?(\d+d)?\d+([-+]\d+)?(,(\d+@)?(\d+d)?\d+([-+]\d+)?)*$/)) {
    console.log('Bad damage "' + damage + '" for companion ' + name);
    return;
  }
  if(!(size + '').match(/^[DTSMLH]/)) {
    console.log('Bad size "' + size + '" for companion ' + name);
    return;
  }
  if(size.length > 1)
    size = size.charAt(0);
  // TODO: backwards compatibility - remove
  if(speed && typeof speed != 'number') {
    console.log('Bad speed "' + speed + '" for companion ' + name);
    return;
  }
  if(level && typeof level != 'number') {
    console.log('Bad level "' + level + '" for companion ' + name);
    return;
  }

  rules.defineRule
    ('animalCompanionStats.Str', 'animalCompanion.' + name, '=', str);
  rules.defineRule
    ('animalCompanionStats.Int', 'animalCompanion.' + name, '=', intel);
  rules.defineRule
    ('animalCompanionStats.Wis', 'animalCompanion.' + name, '=', wis);
  rules.defineRule
    ('animalCompanionStats.Dex', 'animalCompanion.' + name, '=', dex);
  rules.defineRule
    ('animalCompanionStats.Con', 'animalCompanion.' + name, '=', con);
  rules.defineRule
    ('animalCompanionStats.Cha', 'animalCompanion.' + name, '=', cha);
  rules.defineRule
    ('animalCompanionStats.HD', 'animalCompanion.' + name, '=', hd);
  rules.defineRule
    ('animalCompanionStats.AC', 'animalCompanion.' + name, '=', ac);
  let matchInfo = (damage[0] + '').match(/([^-+]*)([-+]\d+)?/);
  rules.defineRule('animalCompanionStats.Melee.1',
    'animalCompanion.' + name, '=', '"' + matchInfo[1] + '"'
  );
  if(damage.length > 1) {
    matchInfo = (damage[1] + '').match(/([^-+]*)([-+]\d+)?/);
    rules.defineRule('animalCompanionStats.Melee.3',
      'animalCompanion.' + name, '=', '",' + matchInfo[1] + '"'
    );
  }
  rules.defineRule('animalCompanionStats.Size',
    'animalCompanion.' + name, '=', '"' + size + '"'
  );
  if(speed != null)
    rules.defineRule('animalCompanionStats.Speed',
      'animalCompanion.' + name, '=', speed,
      'companionNotes.improvedSpeed', '+', '10'
    );
  if(level != null && level > 1) {
    rules.defineRule
      ('animalCompanionStats.Level', 'animalCompanion.' + name, '=', level);
    QuilvynRules.prerequisiteRules
      (rules, 'validation', 'animalCompanion', 'animalCompanion.' + name,
       'companionMasterLevel >= animalCompanionStats.Level');
  }
  rules.defineRule('hasCompanion', 'animalCompanion.' + name, '=', '1');

};

/*
 * Defines in #rules# the rules associated with deity #name#. #alignment# gives
 * the deity's alignment, and #domains# and #weapons# list the associated
 * domains and favored weapons.
 */
SRD35.deityRules = function(rules, name, alignment, domains, weapons) {

  if(!name) {
    console.log('Empty deity name');
    return;
  }
  if(name != 'None' &&
     !((alignment + '') in SRD35.ALIGNMENTS) &&
     !(alignment + '').match(/^(N|[LNC]G|[LNC]E|[LC]N)$/)) {
    console.log('Bad alignment "' + alignment + '" for deity ' + name);
    return;
  }
  if(alignment && alignment.length > 2)
    alignment = alignment.split(' ').map(x => x.charAt(0)).join('');
  if(!Array.isArray(domains)) {
    console.log('Bad domains list "' + domains + '" for deity ' + name);
    return;
  }
  if(rules.getChoices('selectableFeatures')) {
    domains.forEach(d => {
      if(QuilvynUtils.getKeys(rules.getChoices('selectableFeatures'), d + ' Domain').length == 0) {
        console.log('Bad domain "' + d + '" for deity ' + name);
        // Warning only - not critical to definition
      }
    });
  }
  if(!Array.isArray(weapons)) {
    console.log('Bad weapons list "' + weapons + '" for deity ' + name);
    return;
  }
  if(weapons[0] == 'Unarmed') // TODO: backwards compatibility - remove
    weapons[0] = 'Unarmed Strike';
  if(rules.getChoices('weapons')) {
    weapons.forEach(w => {
      if(!(w in rules.getChoices('weapons'))) {
        console.log('Bad weapon "' + w + '" for deity ' + name);
        // Warning only - not critical to definition
      }
    });
  }

  if(rules.deityStats == null) {
    rules.deityStats = {
      alignment:{},
      domains:{},
      weapons:{}
    };
  }

  rules.deityStats.alignment[name] = alignment;
  rules.deityStats.domains[name] = domains.join('/');
  rules.deityStats.weapons[name] = weapons.join('/');

  rules.defineRule('deityAlignment',
    'deity', '=', QuilvynUtils.dictLit(rules.deityStats.alignment) + '[source]'
  );
  rules.defineRule('deityDomains',
    'deity', '=', QuilvynUtils.dictLit(rules.deityStats.domains) + '[source]'
  );
  rules.defineRule('deityFavoredWeapons',
    'deity', '=', QuilvynUtils.dictLit(rules.deityStats.weapons) + '[source]'
  );
  weapons.forEach(w => {
    let focusFeature = 'Weapon Focus (' + w + ')';
    let proficiencyFeature = 'Weapon Proficiency (' + w + ')';
    rules.defineRule('clericFeatures.' + focusFeature,
      'combatNotes.warDomain', '?', null,
      'deityFavoredWeapons', '=', 'source.indexOf("' + w + '") >= 0 ? 1 : null'
    );
    rules.defineRule('clericFeatures.' + proficiencyFeature,
      'combatNotes.warDomain', '?', null,
      'deityFavoredWeapons', '=', 'source.indexOf("' + w + '") >= 0 ? 1 : null'
    );
    rules.defineRule
      ('features.' + focusFeature, 'clericFeatures.' + focusFeature, '=', null);
    rules.defineRule('features.' + proficiencyFeature,
      'clericFeatures.' + proficiencyFeature, '=', null
    );
  });

};

/*
 * Defines in #rules# the rules associated with familiar #name#, which has
 * abilities #str#, #dex#, #con#, #intel#, #wis#, and #cha#, hit dice #hd#,
 * and armor class #ac#. The familiar has attack bonus #attack#, does
 * #damage# damage, moves at #speed# (which can be a fly or swim speed for
 * creatures who normally use that form of movement) and is size #size#. If
 * specified, #level# indicates the minimum master level the character needs to
 * have this animal as a familiar.
 */
SRD35.familiarRules = function(
  rules, name, str, dex, con, intel, wis, cha, hd, ac, attack, damage, size,
  speed, level
) {

  if(!name) {
    console.log('Empty familiar name');
    return;
  }
  if(typeof str != 'number') {
    console.log('Bad str "' + str + '" for familiar ' + name);
    return;
  }
  if(typeof dex != 'number') {
    console.log('Bad dex "' + dex + '" for familiar ' + name);
    return;
  }
  if(typeof con != 'number') {
    console.log('Bad con "' + con + '" for familiar ' + name);
    return;
  }
  if(typeof intel != 'number') {
    console.log('Bad intel "' + intel + '" for familiar ' + name);
    return;
  }
  if(typeof wis != 'number') {
    console.log('Bad wis "' + wis + '" for familiar "' + name);
    return;
  }
  if(typeof cha != 'number') {
    console.log('Bad cha "' + cha + '" for familiar ' + name);
    return;
  }
  if(typeof hd != 'number') {
    console.log('Bad hd "' + hd + '" for familiar ' + name);
    return;
  }
  if(typeof ac != 'number') {
    console.log('Bad ac "' + ac + '" for familiar ' + name);
    return;
  }
  if(typeof attack != 'number') {
    console.log('Bad attack "' + attack + '" for familiar ' + name);
    return;
  }
  if(!(damage + '').match(/^(\d+@)?(\d+d)?\d+([-+]\d+)?(,(\d+@)?(\d+d)?\d+([-+]\d+)?)*$/)) {
    console.log('Bad damage "' + damage + '" for familiar ' + name);
    return;
  }
  if(!(size + '').match(/^[DTSMLH]/)) {
    console.log('Bad size "' + size + '" for familiar ' + name);
    return;
  }
  if(size.length > 1)
    size = size.charAt(0);
  // TODO: backwards compatibility - remove
  if(speed && typeof speed != 'number') {
    console.log('Bad speed "' + speed + '" for familiar ' + name);
    return;
  }
  if(level && typeof level != 'number') {
    console.log('Bad level "' + level + '" for familiar ' + name);
    return;
  }

  rules.defineRule('familiarStats.Str', 'familiar.' + name, '=', str);
  rules.defineRule('familiarStats.Int', 'familiar.' + name, '=', intel);
  rules.defineRule('familiarStats.Wis', 'familiar.' + name, '=', wis);
  rules.defineRule('familiarStats.Dex', 'familiar.' + name, '=', dex);
  rules.defineRule('familiarStats.Con', 'familiar.' + name, '=', con);
  rules.defineRule('familiarStats.Cha', 'familiar.' + name, '=', cha);
  rules.defineRule('familiarStats.HD', 'familiar.' + name, '=', hd);
  rules.defineRule('familiarStats.AC', 'familiar.' + name, '=', ac);
  rules.defineRule('familiarAttack', 'familiar.' + name, '+', attack);
  rules.defineRule('familiarStats.Melee.1',
    'familiar.' + name, '=', '"' + damage.join(',') + '"'
  );
  rules.defineRule
    ('familiarStats.Size', 'familiar.' + name, '=', '"' + size + '"');
  if(speed != null)
    rules.defineRule('familiarStats.Speed', 'familiar.' + name, '=', speed);
  rules.defineRule('features.Familiar ' + name, 'familiar.' + name, '=', '1');
  if(level != null && level > 1) {
    rules.defineRule('familiarStats.Level', 'familiar.' + name, '=', level);
    QuilvynRules.prerequisiteRules
      (rules, 'validation', 'familiar', 'familiar.' + name,
       'familiarMasterLevel >= familiarStats.Level');
  }
  rules.defineRule('hasFamiliar', 'familiar.' + name, '=', '1');

};

/*
 * Defines in #rules# the rules associated with feat #name#. #require# and
 * #implies# list any hard and soft prerequisites for the feat, and #types#
 * lists the categories of the feat.
 */
SRD35.featRules = function(rules, name, requires, implies, types) {

  if(!name) {
    console.log('Empty feat name');
    return;
  }
  if(!Array.isArray(requires)) {
    console.log('Bad requires list "' + requires + '" for feat ' + name);
    return;
  }
  if(!Array.isArray(implies)) {
    console.log('Bad implies list "' + implies + '" for feat ' + name);
    return;
  }
  if(!Array.isArray(types)) {
    console.log('Bad types list "' + types + '" for feat ' + name);
    return;
  }

  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');

  if(requires.length > 0)
    QuilvynRules.prerequisiteRules
      (rules, 'validation', prefix + 'Feat', 'feats.' + name, requires);
  if(implies.length > 0)
    QuilvynRules.prerequisiteRules
      (rules, 'sanity', prefix + 'Feat', 'feats.' + name, implies);
  rules.defineRule('features.' + name, 'feats.' + name, '=', null);
  types.forEach(t => {
    if(t != 'General')
      rules.defineRule('sum' + t.replaceAll(' ', '') + 'Feats',
        'feats.' + name, '+=', null
      );
  });

};

/*
 * Defines in #rules# the rules associated with feat #name# that cannot be
 * derived directly from the attributes passed to featRules.
 */
SRD35.featRulesExtra = function(rules, name) {

  let matchInfo;

  if((matchInfo = name.match(/^Armor Proficiency \((.*)\)$/)) != null) {
    rules.defineRule
      ('armorProficiency.' + matchInfo[1], 'features.' + name, '=', '1');
  } else if(name == 'Dodge') {
    rules.defineRule
      ('armorClassDodgeModifier', 'combatNotes.dodge', '+=', null);
  } else if(name == 'Extra Turning') {
    rules.defineRule
      ('combatNotes.extraTurning', 'feats.Extra Turning', '=', 'source * 4');
    rules.defineRule
      ('combatNotes.turnUndead.3', 'combatNotes.extraTurning', '+', null);
  } else if((matchInfo = name.match(/^(Exotic|Martial)\sWeapon\sProficiency.\((.*)\)$/)) != null) {
    rules.defineRule('weaponProficiency.' + matchInfo[2],
      'features.' + name, '=', '1'
    );
  } else if((matchInfo = name.match(/^((Tower )?Shield) Proficiency$/)) != null) {
    rules.defineRule
      ('armorProficiency.' + matchInfo[1], 'features.' + name, '=', '1');
  } else if(name == 'Toughness') {
    rules.defineRule
      ('combatNotes.toughness', 'feats.Toughness', '=', 'source * 3');
  } else if(name == 'Simple Weapon Proficiency') {
    rules.defineRule('weaponProficiency.Simple Weapons',
      'features.' + name, '=', '1'
    );
  }

};

/*
 * Defines in #rules# the rules associated with with the list #features#. Rules
 * add each feature to #setName# if the value of #levelAttr# is at least equal
 * to the value required for the feature. If #selectable# is true, the user is
 * allowed to select these features for the character, rather than having them
 * assigned automatically.
 */
SRD35.featureListRules = function(
  rules, features, setName, levelAttr, selectable
) {
  QuilvynRules.featureListRules
    (rules, features, setName, levelAttr, selectable);
  setName = setName.charAt(0).toLowerCase() + setName.substring(1).replaceAll(' ', '') + 'Features';
  for(let i = 0; i < features.length; i++) {
    let feature = features[i].replace(/^(.*\?\s*)?\d+:/, '');
    let matchInfo =
      feature.match(/([A-Z]\w*)\s(Familiarity|Proficiency)\s\((([^\(]|\([^\)]*\))*)\)$/);
    if(matchInfo) {
      let group = matchInfo[1].toLowerCase();
      let elements = matchInfo[3].split(/\/|;\s*/);
      for(let j = 0; j < elements.length; j++) {
        rules.defineRule(group + matchInfo[2] + '.' + elements[j],
          setName + '.' + feature, '=', '1'
        );
      }
    }
  }
};

/*
 * Defines in #rules# the rules associated with feature #name#. #sections# lists
 * the sections of the notes related to the feature and #notes# the note texts;
 * the two must have the same number of elements. #spells# lists any spells
 * acquired as part of the feature, #spellAbility# is the ability used to
 * calculate attack and difficulty class for these spells, and #spellLevel# is
 * the level variable (defaults to 'level') used when computing spell effects.
 */
SRD35.featureRules = function(
  rules, name, sections, notes, spells, spellAbility, spellLevel
) {

  if(!name) {
    console.log('Empty feature name');
    return;
  }
  if(!Array.isArray(sections) || sections.length == 0) {
    console.log('Bad sections list "' + sections + '" for feature ' + name);
    return;
  }
  if(!Array.isArray(notes)) {
    console.log('Bad notes list "' + notes + '" for feature ' + name);
    return;
  }
  if(sections.length != notes.length) {
    console.log(sections.length + ' sections, ' + notes.length + ' notes for feature ' + name);
    return;
  }
  if(spells != null && !Array.isArray(spells)) {
    console.log('Bad spell list "' + spells + '" for feature ' + name);
    return;
  }
  if(spellAbility != null && !(spellAbility in SRD35.ABILITIES)) {
    console.log('Bad spell ability "' + spellAbility + '" for feature ' + name);
    return;
  }
  if(spellLevel != null && typeof spellLevel != 'string') {
    console.log('Bad spell level "' + spellLevel + '" for feature ' + name);
    return;
  }

  notes = notes.map(x => QuilvynRules.wrapVarsContainingSpace(x));

  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');
  let skillPrereqPossible = true;
  let skillsBoosted = [];

  for(let i = 0; i < sections.length; i++) {

    let section = sections[i].toLowerCase();
    let effects = notes[i];
    let matchInfo;
    let maxSubnote =
      effects.includes('%1') ? +effects.match(/%\d/g).sort().pop().replace('%') :
      effects.includes('%V') ? 0 : -1;
    let note = section + 'Notes.' + prefix;
    let priorInSection =
      sections.slice(0, i).filter(x => x.toLowerCase() == section.toLowerCase()).length;
    if(priorInSection > 0)
      note += '-' + priorInSection;

    rules.defineChoice
      ('notes', note + ':' + effects.replaceAll(/\(save ([A-Z]\w+)/g, '(<b>save $1</b>'));
    rules.defineRule
      (note, 'features.' + name, effects.indexOf('%V') >= 0 ? '?' : '=', null);

    while(effects.length > 0) {

      let m = effects.match(/^((%\{[^\}]*\}|[^\/])*)\/?(.*)$/);
      let effect = m[1];
      effects = m[3];
      if((matchInfo = effect.match(/^([-+x](\d+(\.\d+)?|%[V1-9]|%\{[^\}]*\}))\s+(.*)$/)) != null) {

        let adjust = matchInfo[1];
        let adjusted = matchInfo[4];

        // Support +%{expr} by evaling expr for each id it contains
        if(adjust.match(/%{/) && !adjusted.match(/\b[a-z]/)) {
          let expression = adjust.substring(3, adjust.length - 1);
          let ids = new Expr(expression).identifiers();
          let sn = ++maxSubnote;
          let target = sn>0 ? note + '.' + sn : note;
          // Make the expr evaluation dependent on the feature. Note that, in
          // the case of sn==0, we're deliberately overriding the '=' rule for
          // note that we defined above, before the while loop.
          rules.defineRule(target, 'features.' + name, '?', null);
          if(ids.length == 0) {
            // Degenerate case where expr contains only constants--probably
            // won't happen in practice, but handle it anyway
            rules.defineRule
              (target, '', '=', '"' + new Expr(expression).eval() + '"');
          } else {
            ids.forEach(id => {
              if(expression.trim() == id)
                rules.defineRule(target, id, '=', null);
              else
                rules.defineRule
                  (target, id, '=', 'new Expr("' + expression + '").eval(dict)');
            });
          }
          adjust = '%' + (sn==0 ? 'V' : sn);
        }

        let adjuster =
          adjust.match(/%\d/) ? note + '.' + adjust.replace(/.*%/, '') : note;
        let op = adjust.startsWith('x') ? '*' : '+';
        if(op == '*')
          adjust = adjust.substring(1);

        if(adjusted in SRD35.ABBREVIATIONS)
          adjusted = SRD35.ABBREVIATIONS[adjusted];
          
        if((matchInfo = adjusted.match(/^(([A-Z][a-z]*)\s)?Feat\b/)) != null) {
          adjusted = 'featCount.' + (matchInfo[2] ? matchInfo[2] : 'General');
        } else if(adjusted == 'Turnings') {
          adjusted = 'combatNotes.turnUndead.2';
        } else if(adjusted.match(/^Spell\sDC\s\(.*\)$/)) {
          adjusted = 'spellDCSchoolBonus.' + adjusted.replace('Spell DC (', '').replace(')', '');
        } else if(section == 'save' && adjusted.match(/^[A-Z]\w*$/)) {
          adjusted = 'save.' + adjusted;
        } else if(section == 'skill' &&
                  adjusted != 'Language Count' &&
                  adjusted != 'Skill Points' &&
                  adjusted.match(/^[A-Z][a-z]*(\s[A-Z][a-z]*)*(\s\([A-Z][a-z]*(\s[A-Z][a-z]*)*\))?$/)) {
          let skillAttr = 'skills.' + adjusted;
          if(adjust.startsWith('-'))
            skillPrereqPossible = false;
          else if(!skillsBoosted.includes(skillAttr))
            skillsBoosted.push(skillAttr);
          adjusted = 'skillModifier.' + adjusted;
        } else if((matchInfo = adjusted.match(/^(deflection|dexterity|dodge|enhancement|insight|luck|natural armor|profane|sacred|shield|size)( enhancement)? (bonus|penalty) to Armor Class$/)) != null) {
          adjusted =
            'armorClass' + matchInfo[1].charAt(0).toUpperCase() + matchInfo[1].substring(1).replace(' armor', 'Armor') + (matchInfo[2] ? 'Enhancement' : '') + 'Modifier';
          op = matchInfo[1] == 'dodge' ? '+=' : '^=';
        } else if(adjusted.match(/^[A-Z][a-z]*(\s[A-Z][a-z]*)*$/)) {
          adjusted =
            adjusted.charAt(0).toLowerCase() + adjusted.substring(1).replaceAll(' ', '');
        } else if((matchInfo = adjusted.match(/^caster level on (.*) spells$/)) != null) {
          adjusted = 'spellEffectsCasterLevelBonus.' + matchInfo[1];
          op += '=';
        } else {
          skillPrereqPossible = false;
          continue;
        }
        rules.defineRule(adjusted,
          adjuster, op, !adjust.includes('%') ? adjust : adjust.startsWith('-') ? '-source' : 'source'
        );
        if(adjust == '%1' && !effect.includes(adjust))
          rules.defineRule(adjuster, note, '?', null);

      }

      // Generate rules for common notes:

      // ... are/is a class skill/skills
      if(section == 'skill' &&
         // matches "X is a class skill", "X and Y are class skills", and
         // "X, Y, and Z are class skills" (final comma optional), where each
         // skill may have multiple words and a subskill in parens, with each
         // word starting with a capital letter; each skill may begin with
         // "all" to indicate a set of skills, e.g., all Knowledge skills
         effect.match(/^[A-Z]\w+(\s+\(?[A-Z]\w+\)?)*((,\s*and\s+|,\s*|\s+and\s+)(all\s+)?[A-Z]\w+(\s+\(?[A-Z]\w+\)?)*)*\s+(is\sa|are)\sclass\sskills?$/)) {
        let skills = effect.replace(/\s+(is\sa|are)\sclass\sskills?$/, '');
        skills.split(/,\s*and\s+|,\s*|\s+and\s+/).forEach(s => {
          s = s.replace(/^[Aa]ll\s+/, '');
          if(s.match(/^[A-Z][a-z]*(\s[A-Z][a-z]*)*(\s\([A-Z][a-z]*(\s[A-Z][a-z]*)*\))?$/)) {
            rules.defineRule('classSkills.' + s, note, '=', '1');
            let skillAttr = 'skills.' + s;
            if(!skillsBoosted.includes(skillAttr))
              skillsBoosted.push(skillAttr);
          } else {
            skillPrereqPossible = false;
          }
        });
      }

      // Has immunity to ...
      if((matchInfo = effect.match(/^Has immunity to (\w+)$/)))
        rules.defineRule('resistance.' + matchInfo[1].charAt(0).toUpperCase() + matchInfo[1].substring(1),
          note, '=', '"immune"'
        );

      // Has increased ... effects
      if(effect.match(/^Has increased .* effects$/))
        rules.defineRule('italics', note, '=', 'null');

      // Has the ... feature
      if((matchInfo = effect.match(/^Has\s+the\s+(.*)\s+features?$/))) {
        let features = matchInfo[1].split(/\s*,\s*|\s*\band\s+/);
        features.forEach(f => {
          f = f.trim();
          if(f != '' && !f.includes('%'))
            rules.defineRule('features.' + f, note, '=', '1');
        });
      }

      // Has resistance D|%V to ...
      matchInfo = effect.match(/^Has resistance (\d+|%V) to (\w+)$/);
      if(matchInfo)
        rules.defineRule('resistance.' + matchInfo[2].charAt(0).toUpperCase() + matchInfo[2].substring(1),
          note, '=', matchInfo[1]=='%V' ? 'source' : matchInfo[1]
        );

      // Weapon Familiarity or Proficiency (weapon[; weapon ...])
      matchInfo =
        effect.match(/([A-Z]\w*)\s(Familiarity|Proficiency)\s\((([^\(]|\([^\)]*\))*)\)$/);
      if(matchInfo) {
        let group = matchInfo[1].toLowerCase();
        let elements = matchInfo[3].split(/\/|;\s*/);
        for(let j = 0; j < elements.length; j++) {
          if(!elements[j].match(/^%{.*}$/)) {
            rules.defineRule
              (group + matchInfo[2] + '.' + elements[j], note, '=', '1');
          }
        }
      }

    }

  }

  if(skillsBoosted.length > 0 && skillPrereqPossible) {
    QuilvynRules.prerequisiteRules
      (rules, 'sanity', prefix, 'features.' + name,
       skillsBoosted.join(' > 0 || ') + ' > 0');
  }

  if(spells && spells.length > 0) {
    spellAbility = !spellAbility ? 'charisma' : spellAbility.toLowerCase();
    let spellType = name.replaceAll(/[-' \(\)]/g, '');
    // Display attack and DC values when this feature is acquired.
    rules.defineRule('casterLevels.' + spellType,
      'features.' + name, '?', null,
      spellLevel || 'level', '=', null
    );
    rules.defineRule('spellModifier.' + spellType,
      'casterLevels.' + spellType, '?', null,
      (spellAbility || 'charisma') + 'Modifier', '=', null
    );
    rules.defineRule('spellDifficultyClass.' + spellType,
      'features.' + name, '=', '0',
      'spellModifier.' + spellType, '+', '10 + source'
    );
    SRD35.featureSpells
      (rules, name, spellType, spellAbility, spellLevel || 'level', '', spells);
  }

};

/*
 * Defines in #rules# the rules associated with goody #name#, triggered by
 * a starred line in the character notes that matches #pattern#. #effect#
 * specifies the effect of the goody on each attribute in list #attributes#.
 * This is one of "add" (adds #value# to the attribute), "set" (replaces
 * the value of the attribute by #value#), "lower" (decreases the value to
 * #value#), or "raise" (increases the value to #value#). #value#, if null,
 * defaults to 1; occurrences of $1, $2, ... in #value# reference capture
 * groups in #pattern#. #sections# and #notes# list the note sections
 * ("attribute", "combat", "companion", "feature", "magic", "save", or "skill")
 * and formats that show the effects of the goody on the character sheet.
 */
SRD35.goodyRules = function(
  rules, name, pattern, effect, value, attributes, sections, notes
) {
  // Hack to support OrSet effects by overriding the rules defined by
  // QuilvynRules.goodyRules. Should move there when it's next modified.
  let extendedEffect = effect.includes('OrSet');
  effect = effect.replace('OrSet', '');
  QuilvynRules.goodyRules
    (rules, name, pattern, effect, value, attributes, sections, notes);
  if(extendedEffect) {
    let op = {'add':'+=', 'lower':'v=', 'raise':'^=', 'set':'='}[effect];
    attributes.forEach(a => {
      rules.defineRule
        (a, sections[0] + 'Notes.goodies' + name.replaceAll(' ', ''), op, null);
    });
  }
};

/* Defines in #rules# the rules associated with language #name#. */
SRD35.languageRules = function(rules, name) {
  if(!name) {
    console.log('Empty language name');
    return;
  }
  // No rules pertain to language
};

/*
 * Defines in #rules# the rules associated with path #name#, which is a
 * selection for characters belonging to #group# and tracks path level via
 * #levelAttr#. The path grants the features listed in #features#. If the path
 * grants spell slots, #spellAbility# names the ability for computing spell
 * difficulty class, and #spellSlots# lists the number of spells per level per
 * day granted.
 */
SRD35.pathRules = function(
  rules, name, group, levelAttr, features, selectables, spellAbility, spellSlots
) { // TODO: backwards compatibility - remove

  if(!name) {
    console.log('Empty path name');
    return;
  }
  if(!group) {
    console.log('Bad group "' + group + '" for path ' + name);
    return;
  }
  if(!(levelAttr + '').startsWith('level')) {
    console.log('Bad level "' + levelAttr + '" for path ' + name);
    return;
  }
  if(!Array.isArray(features)) {
    console.log('Bad features list "' + features + '" for path ' + name);
    return;
  }
  if(!Array.isArray(selectables)) {
    console.log('Bad selectables list "' + selectables + '" for path ' + name);
    return;
  }
  if(spellAbility) {
    spellAbility = spellAbility.toLowerCase();
    if(!(spellAbility.charAt(0).toUpperCase() + spellAbility.substring(1) in SRD35.ABILITIES)) {
      console.log('Bad spell ability "' + spellAbility + '" for path ' + name);
      return;
    }
  }
  if(!Array.isArray(spellSlots)) {
    console.log('Bad spellSlots list "' + spellSlots + '" for path ' + name);
    return;
  }

  let pathLevel =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '') + 'Level';

  rules.defineRule(pathLevel,
    'features.' + name, '?', null,
    levelAttr, '=', null
  );

  QuilvynRules.featureListRules(rules, features, group, pathLevel, false);
  QuilvynRules.featureListRules(rules, selectables, group, pathLevel, true);

  if(spellSlots.length > 0) {

    rules.defineRule('casterLevels.' + name,
      pathLevel, '=', null,
      'magicNotes.casterLevelBonus', '+', null
    );
    rules.defineRule('spellSlotLevel.' + name,
      pathLevel, '=', null,
      'magicNotes.casterLevelBonus', '+', null
    );
    QuilvynRules.spellSlotRules(rules, 'spellSlotLevel.' + name, spellSlots);

    for(let i = 0; i < spellSlots.length; i++) {
      let matchInfo = spellSlots[i].match(/^(\D+)(\d):/);
      if(!matchInfo) {
        console.log('Bad format for spell slot "' + spellSlots[i] + '"');
        continue;
      }
      let spellType = matchInfo[1];
      if(spellType != name)
        rules.defineRule
          ('casterLevels.' + spellType, 'casterLevels.' + name, '^=', null);
      rules.defineRule('spellDifficultyClass.' + spellType,
        'casterLevels.' + spellType, '?', null,
        spellAbility + 'Modifier', '=', '10 + source'
      );
    }
  }

};


/*
 * Defines in #rules# the rules associated with race #name#, which has the list
 * of hard prerequisites #requires#. #features# and #selectables# list
 * associated features and #languages# any automatic languages. #size# and
 * #speed# give the race's size (one of Small, Medium, or Large) and speed.
 */
SRD35.raceRules = function(
  rules, name, requires, features, selectables, languages, size, speed
) {

  if(!name) {
    console.log('Empty race name');
    return;
  }
  if(!Array.isArray(requires)) {
    console.log('Bad requires list "' + requires + '" for race ' + name);
    return;
  }
  if(!Array.isArray(features)) {
    console.log('Bad features list "' + features + '" for race ' + name);
    return;
  }
  if(!Array.isArray(selectables)) {
    console.log('Bad selectables list "' + selectables + '" for race ' + name);
    return;
  }
  if(!Array.isArray(languages)) {
    console.log('Bad languages list "' + languages + '" for race ' + name);
    return;
  }
  if(rules.getChoices('languages')) {
    languages.forEach(l => {
      if(l != 'any' && !(l in rules.getChoices('languages'))) {
        console.log('Bad language "' + l + '" for race ' + name);
        // Warning only - not critical to definition
      }
    });
  }
  if(size == null) // TODO: backwards compatibility - remove
    size = features.includes('Small') ? 'Small' : 'Medium';
  if(!(size+'').match(/^(Large|Medium|Small)$/)) {
    console.log('Bad size "' + size + '" for race ' + name);
    return;
  }
  if(speed == null) // TODO: backwards compatibility - remove
    speed = features.includes('Slow') ? 20 : 30;
  if(typeof(speed) != 'number') {
    console.log('Bad speed "' + speed + '" for race ' + name);
    return;
  }

  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');
  let raceLevel = prefix + 'Level';

  rules.defineRule(raceLevel,
    'race', '?', 'source == "' + name + '"',
    'level', '=', null
  );

  if(requires.length > 0)
    QuilvynRules.prerequisiteRules
      (rules, 'validation', prefix + 'Race', raceLevel, requires);

  SRD35.featureListRules(rules, features, name, raceLevel, false);
  SRD35.featureListRules(rules, selectables, name, raceLevel, true);
  rules.defineSheetElement(name + ' Features', 'Feats+', null, '; ');
  rules.defineChoice('extras', prefix + 'Features');

  if(languages.length > 0) {
    rules.defineRule('languageCount', raceLevel, '=', languages.length);
    languages.forEach(l => {
      if(l != 'any')
        rules.defineRule('languages.' + l, raceLevel, '=', '1');
    });
  }

  rules.defineRule('size', raceLevel, '=', '"' + size + '"');
  rules.defineRule('baseSpeed', raceLevel, '=', speed);

};

/*
 * Defines in #rules# the rules associated with race #name# that cannot be
 * derived directly from the attributes passed to raceRules.
 */
SRD35.raceRulesExtra = function(rules, name) {
  if(name.match(/Gnome/)) {
    rules.defineRule('spells.Dancing Lights(GnomeMagic0 Evoc)',
      'charisma', '?', 'source>=10'
    );
    rules.defineRule('spells.Ghost Sound(GnomeMagic0 Illu)',
      'charisma', '?', 'source>=10'
    );
    rules.defineRule('spells.Prestidigitation(GnomeMagic0 Univ)',
      'charisma', '?', 'source>=10'
    );
  } else if(name.match(/Dwarf/)) {
    rules.defineRule
      ('abilityNotes.armorSpeedAdjustment', 'abilityNotes.steady', '^', '0');
  } else if(name == 'Human') {
    rules.defineRule
      ('skillNotes.skillBonus(Human)', 'level', '=', 'source + 3');
  }
};

/*
 * Defines in #rules# the rules required to give feature #name# to race
 * #raceName# at level #level#. #selectable# gives the category if this feature
 * is selectable; it is otherwise null. #require# lists any hard prerequisites
 * for the feature, and #replace# lists any race features that this new one
 * replaces.
 */
SRD35.raceFeatureRules = function(
  rules, name, require, raceName, level, selectable, replace
) {

  if(!name) {
    console.log('Empty race feature name');
    return;
  }
  if(!Array.isArray(require)) {
    console.log('Bad require list "' + require + '" for race feature ' + name);
    return;
  }
  if(!(raceName in rules.getChoices('races'))) {
    console.log('Bad race "' + raceName + '" for race feature ' + name);
    return;
  }
  if(typeof level != 'number') {
    console.log('Bad level "' + level + '" for race feature ' + name);
    return;
  }
  if(selectable && typeof selectable != 'string') {
    console.log('Bad selectable "' + selectable + '" for race feature ' + name);
    return;
  }
  if(!Array.isArray(replace)) {
    console.log('Bad replace list "' + replace + '" for race feature ' + name);
    return;
  }

  let prefix =
    raceName.charAt(0).toLowerCase() + raceName.substring(1).replaceAll(' ','');
  let raceLevel = prefix + 'Level';
  let featureSpec = level + ':' + name;
  if(selectable)
    featureSpec += ':' + selectable;
  if(require.length > 0)
    featureSpec = require.join('/') + ' ? ' + featureSpec;
  SRD35.featureListRules
    (rules, [featureSpec], raceName, raceLevel, selectable ? true : false);
  if(selectable) {
    let countVar =
      'selectableFeatureCount.' + raceName + ' (' + selectable + ')';
    if(!rules.getSources(countVar))
      rules.defineRule(countVar,
        raceLevel, '=', level>1 ? 'source>=' + level + ' ? 1 : null' : '1'
      );
  }
  replace.forEach(f => {
    let hasVar = 'has' + f.replaceAll(' ', '');
    rules.defineRule(prefix + 'Features.' + f, hasVar, '?', 'source==1');
    rules.defineRule(hasVar,
      raceLevel, '=', '1',
      prefix + 'Features.' + name, '=', '0'
    );
  });

};

/*
 * Defines in #rules# the rules associated with magic school #name#, which
 * grants the list of #features#.
 */
SRD35.schoolRules = function(rules, name, features) {

  if(!name) {
    console.log('Empty school name');
    return;
  }
  if(!Array.isArray(features)) {
    console.log('Bad features list "' + features + '" for school ' + name);
    return;
  }

  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ','');
  let schoolLevel = prefix + 'Level';

  rules.defineRule(schoolLevel,
    'features.School Specialization (' + name + ')', '?', null,
    'levels.Wizard', '=', null
  );
  rules.defineRule('spellEffectsCasterLevelBonus.' + name.replaceAll(' ', ''),
    'spellEffectsCasterLevelBonus.all', '+=', null
  );
  rules.defineRule('spellDCSchoolBonus.' + name, 'casterLevel', '=', '0');
  SRD35.featureListRules(rules, features, 'Wizard', schoolLevel, false);

  for(let i = 1; i <= 9; i++) {
    rules.defineRule('spellSlots.W' + i,
      'magicNotes.schoolSpecialization(' + name + ')', '+', '1'
    );
  }

  let note = 'validationNotes.' + prefix + 'SchoolOpposition';
  rules.defineChoice('notes', note + ':Cannot oppose specialized school');
  rules.defineRule(note,
    'features.School Specialization (' + name + ')', '?', null,
    'features.School Opposition (' + name + ')', '=', '1'
  );

};

/*
 * Defines in #rules# the rules associated with shield #name#, which adds #ac#
 * to the character's armor class, requires a #weight# proficiency level to
 * use effectively, allows a maximum dex bonus to ac of #maxDex#, imposes
 * #skillFail# on specific skills and yields a #spellFail# percent chance of
 * arcane spell failure.
 */
SRD35.shieldRules = function(
  rules, name, ac, weight, maxDex, skillFail, spellFail
) {

  // TODO: Backwards compatibility (maxDex param was added in v2.4) - remove
  if(spellFail == null) {
    spellFail = skillFail;
    skillFail = maxDex;
    maxDex = 10;
  }

  if(!name) {
    console.log('Empty shield name');
    return;
  }
  if(typeof ac != 'number') {
    console.log('Bad ac "' + ac + '" for shield ' + name);
    return;
  }
  if(typeof weight != 'string' ||
     !weight.match(/^(none|light|medium|heavy|tower)$/i)) {
    console.log('Bad weight "' + weight + '" for shield ' + name);
    return;
  }
  if(typeof maxDex != 'number') {
    console.log('Bad max dex "' + maxDex + '" for armor ' + name);
    return;
  }
  if(typeof skillFail != 'number') {
    console.log('Bad skillFail "' + ac + '" for shield ' + name);
    return;
  }
  if(typeof spellFail != 'number') {
    console.log('Bad spellFail "' + ac + '" for shield ' + name);
    return;
  }

  if(rules.shieldStats == null) {
    rules.shieldStats = {
      ac:{},
      weight:{},
      dex:{},
      skill:{},
      spell:{}
    };
  }
  rules.shieldStats.ac[name] = ac;
  rules.shieldStats.weight[name] = weight;
  rules.shieldStats.dex[name] = maxDex;
  rules.shieldStats.skill[name] = skillFail;
  rules.shieldStats.spell[name] = spellFail;

  rules.defineRule('armorClassShieldModifier',
    'shield', '=', QuilvynUtils.dictLit(rules.shieldStats.ac) + '[source]'
  );
  rules.defineRule('magicNotes.arcaneSpellFailure',
    'shield', '+=', QuilvynUtils.dictLit(rules.shieldStats.spell) + '[source]'
  );
  rules.defineRule('shieldSkill',
    'shield', '=', QuilvynUtils.dictLit(rules.shieldStats.skill) + '[source]'
  );
  rules.defineRule('shieldWeight',
    'shield', '=', QuilvynUtils.dictLit(rules.shieldStats.weight) + '[source]'
  );
  rules.defineRule('dexterityArmorClassModifier',
    'shield', 'v', QuilvynUtils.dictLit(rules.shieldStats.dex) + '[source]'
  );
  rules.defineRule('skillNotes.armorSkillCheckPenalty',
    'shield', '+', QuilvynUtils.dictLit(rules.shieldStats.skill) + '[source]'
  );

};

/*
 * Defines in #rules# the rules associated with skill #name#, associated with
 * basic ability #ability#. #untrained# is a boolean indicating whether or not
 * the skill can be used untrained. #classes# lists the classes for which this
 * is a class skill; a value of "all" indicates that this is a class skill for
 * all classes. #synergies# lists any synergies with other skills and abilities
 * granted by high ranks in this skill.
 */
SRD35.skillRules = function(
  rules, name, ability, untrained, classes, synergies
) {

  if(!name) {
    console.log('Empty skill name');
    return;
  }
  if(ability) {
    ability = ability.toLowerCase();
    if(!(ability.charAt(0).toUpperCase() + ability.substring(1) in SRD35.ABILITIES)) {
      console.log('Bad ability "' + ability + '" for skill ' + name);
      return;
    }
  }
  if(typeof untrained != 'boolean') {
    console.log('Bad untrained "' + untrained + '" for skill ' + name);
  }
  if(!Array.isArray(classes)) {
    console.log('Bad classes list "' + classes + '" for skill ' + name);
    return;
  }
  if(rules.getChoices('levels')) {
    classes.forEach(c => {
      if(c != "all" && !(c in rules.getChoices('levels'))) {
        console.log('Bad class "' + c + '" for skill ' + name);
        return;
      }
    });
  }
  if(!Array.isArray(synergies)) {
    console.log('Bad synergies list "' + synergies + '" for skill ' + name);
    return;
  }

  rules.defineChoice('notes', 'skills.' + name + ':(%1%2) %V (%3)');

  if(classes.indexOf("all") >= 0) {
    rules.defineRule('classSkills.' + name, 'level', '=', '1');
  } else {
    classes.forEach(c => {
      rules.defineRule('classSkills.' + name, 'levels.' + c, '=', '1');
    });
  }
  if(name.indexOf(' (') >= 0) {
    rules.defineRule('classSkills.' + name,
      'classSkills.' + name.replace(/\s+\(.*/, ''), '=', '1'
    );
  }
  rules.defineRule('skillModifier.' + name,
    'skills.' + name, '=', 'source / 2',
    'classSkills.' + name, '*', 'source > 0 ? 2 : null'
  );
  if(ability) {
    rules.defineRule('skillModifier.' + name, ability + 'Modifier', '+', null);
    rules.defineRule
      ('skills.' + name + '.1', 'skills.' + name, '=', '"' + ability.substring(0,3) + '"');
  } else {
    rules.defineRule('skills.' + name + '.1', 'skills.' + name, '=', '""');
  }
  rules.defineRule('skills.' + name + '.2',
    'skills.' + name, '?', 'source != null',
    '', '=', '";cc"',
    'classSkills.' + name, '=', '""'
  );
  rules.defineRule('skills.' + name + '.3',
    'skillModifier.' + name, '=', 'source>=0 ? "+" + source : source'
  );

  if(synergies.length > 0) {
    SRD35.featureRules
      (rules, name + ' Synergy', ['skill'], ['+2 ' + synergies.join('/+2 ')]);
    rules.defineRule('features.' + name + ' Synergy',
      'skills.' + name, '=', 'source >= 5 ? 1 : null'
    );
  }

  if(name.startsWith('Knowledge ')) {
    rules.defineRule
      ('classSkills.' + name, 'skillNotes.knowledgeDomain', '=', '1');
    // For Loremaster
    rules.defineRule('countKnowledgeSkillsGe10',
      'skills.' + name, '+=', 'source >= 10 ? 1 : null'
    );
  }

};

/*
 * Defines in #rules# the rules associated with skill #name# that cannot be
 * derived directly from the attributes passed to skillRules.
 */
SRD35.skillRulesExtra = function(rules, name) {
  if(name == 'Jump') {
    rules.defineRule('skillNotes.speedJumpModifier',
      'speed', '=',  'Math.floor((source - 30) / 10) * (source > 30 ? 4 : 6)'
    );
    rules.defineRule
      ('skillModifier.Jump', 'skillNotes.speedJumpModifier', '+', null);
  } else if(name == 'Knowledge (Religion)') {
    rules.defineRule('combatNotes.turnUndead.2',
      'skillNotes.knowledge(Religion)Synergy', '+', '2'
    );
  } else if(name == 'Speak Language') {
    rules.defineRule('languageCount', 'skills.Speak Language', '+', null);
  } else if(name == 'Swim') {
    rules.defineChoice('notes', 'skillNotes.armorSwimCheckPenalty:%V Swim');
    rules.defineRule
      ('skillModifier.Swim', 'skillNotes.armorSwimCheckPenalty', '+', null);
    rules.defineRule('skillNotes.armorSwimCheckPenalty',
      'skillNotes.armorSkillCheckPenalty', '=', 'source * 2'
    );
  } else if(name == 'Tumble') {
    let affected = [
     'Balance', 'Climb', 'Escape Artist', 'Hide', 'Jump', 'Move Silently',
     'Sleight Of Hand', 'Tumble'
    ];
    rules.defineChoice('notes', 'skillNotes.armorSkillCheckPenalty:%V ' + affected.join('/%V '));
    affected.forEach(a => {
      rules.defineRule
        ('skillModifier.' + a, 'skillNotes.armorSkillCheckPenalty', '+', null);
    });
  }
};

/*
 * Defines in #rules# the rules associated with spell #name#, which is from
 * magic school #school#. #casterGroup# and #level# are used to compute any
 * saving throw value required by the spell. #description# is a concise
 * description of the spell's effects. #liquids# lists any liquid forms via
 * which the spell can be applied.
 */
SRD35.spellRules = function(
  rules, name, school, casterGroup, level, description, domainSpell, liquids
) {

  let descriptors = [];
  let subschools = [];

  if(!name) {
    console.log('Empty spell name');
    return;
  }
  if(school && school.includes('(')) {
    subschools =
      school.replace(/.*\(/, '').replace(/\).*/, '').split(/\s*,\s*/);
    school = school.replace(/\s*\(.*\)/, '');
    subschools.forEach(s => {
      if(!SRD35.spellRules.KNOWN_SUBSCHOOLS.includes(s))
        console.log('Unknown subschool "' + s + '" for spell ' + name);
    });
  }
  if(school && school.includes('[')) {
    descriptors =
      school.replace(/.*\[/, '').replace(/\].*/, '').split(/\s*,\s*/);
    school = school.replace(/\s*\[.*\]/, '');
    descriptors.forEach(d => {
      if(!SRD35.spellRules.KNOWN_DESCRIPTORS.includes(d))
        console.log('Unknown descriptor "' + d + '" for spell ' + name);
    });
  }
  if(school && !(school in rules.getChoices('schools'))) {
    console.log('Bad school "' + school + '" for spell ' + name);
    return;
  }
  if(!casterGroup.match(/^[A-Z][A-Za-z' ]*$/)) {
    console.log('Bad caster group "' + casterGroup + '" for spell ' + name);
    return;
  }
  if(typeof level != 'number') {
    console.log('Bad level "' + level + '" for spell ' + name);
    return;
  }
  if(description == null) {
    console.log('Empty description for spell ' + name);
    return;
  }
  // TODO: backwards compatibility - remove
  if(liquids == null)
    liquids = [];
  if(!Array.isArray(liquids)) {
    console.log('Bad liquids "' + liquids + '" for spell ' + name);
    return;
  }

  let expr;

  description = QuilvynRules.wrapVarsContainingSpace(description);

  // Translate deprecated interpolation format
  // ${?L\d*((div|max|min|minus|plus|times)\d+)*}?
  // into %{} notation
  // TODO: backwards compatibility - remove
  let interpolations = description.match(/\$(\w+|\{[^}]+\})/g);
  if(interpolations) {
    for(let i = 0; i < interpolations.length; i++) {
      let interpolation = interpolations[i];
      expr = interpolation[1] == '{' ?
        interpolation.substring(2, interpolation.length - 1) :
        interpolation.substring(1);
      if(SRD35.ABBREVIATIONS[expr])
        expr = SRD35.ABBREVIATIONS[expr];
      let term = expr.match(/^L(\d*)/);
      if(term)
        expr = expr.replace(term[0], 'lvl' + (term[1] ? '*' + term[1] : ''));
      while((term = expr.match(/(div|max|min|minus|plus|times)(\d+)/))) {
        if(term[1] == 'div')
          expr = expr.replace(term[0], '//' + term[2]);
        else if(term[1] == 'max')
          expr = '(' + expr.replace(term[0], '>?' + term[2] + ')');
        else if(term[1] == 'min')
          expr = '(' + expr.replace(term[0], '<?' + term[2] + ')');
        else if(term[1] == 'minus')
          expr = '(' + expr.replace(term[0], '-' + term[2] + ')');
        else if(term[1] == 'plus')
          expr = '(' + expr.replace(term[0], '+' + term[2] + ')');
        else // times
          expr = expr.replace(term[0], '*' + term[2]);
      }
      description = description.replace(interpolations[i], '%{' + expr + '}');
    }
  }

  let save;
  let spellDescription = description;
  let itemDescription = description;
  while((save=spellDescription.match(/(\(save\s+([A-Z]\w+))([^\)]*)\)/)) != null) {
    if(save[3].match(/\bDC\b/)) {
      spellDescription =
        spellDescription.replace(save[1], '(<b>save ' + save[2] + '</b>');
      itemDescription =
        itemDescription.replace(save[1], '(<b>save ' + save[2] + '</b>');
    } else {
      let minDC = 10 + Math.floor(level / 2);
      expr =
        '(spellDifficultyClass.' + (domainSpell ? 'Domain' : casterGroup) +
        '||' + minDC + ')+' + level;
      if(school)
        expr += '+(' + (school.includes(' ') ? '$"' : '') + 'spellDCSchoolBonus.' + school + (school.includes(' ') ? '"' : '') + '||0)';
      spellDescription =
        spellDescription.replace(save[1], '(<b>save ' + save[2] + '</b> DC %{' + expr + '}');
      itemDescription =
        itemDescription.replace(save[1], '(<b>save ' + save[2] + '</b> DC ' + (minDC + level));
    }
  }

  expr = 'casterLevels.' + (domainSpell ? 'Domain' : casterGroup);
  let effectsBonus =
    school ? 'spellEffectsCasterLevelBonus.' + school.replaceAll(' ', '') : 'spellEffectsCasterLevelBonus.all';
  effectsBonus = '(' + effectsBonus + '||0)';
  subschools.forEach(s => {
    if(s.match(/[-\s\(\)]/))
      // N.B. doubled $ because we'll use this in replaceAll()
      effectsBonus += "+($$'spellEffectsCasterLevelBonus." + s + "'||0)";
    else
      effectsBonus += '+(spellEffectsCasterLevelBonus.' + s + '||0)';
  });
  descriptors.forEach(d => {
    if(d.match(/[-'\s\(\)]/))
      // N.B. doubled $ because we'll use this in replaceAll()
      effectsBonus += "+($$'spellEffectsCasterLevelBonus." + d + "'||0)";
    else
      effectsBonus += '+(spellEffectsCasterLevelBonus.' + d + '||0)';
  });
  rules.defineChoice
    ('notes', 'spells.' + name + ':' + spellDescription.replaceAll('lvl', '(' + expr + '+' + effectsBonus + ')'));

  // Try to replace caster level references in description with minimum caster
  // level from existing classes. If none are defined yet, classRules will
  // handle the replacement later.
  let classes = rules.getChoices('levels');
  let matchInfo;
  if(classes != null) {
    let pat = new RegExp(casterGroup + level + ':(\\d+)=');
    for(let c in classes) {
      if((matchInfo = classes[c].match(pat)))
        expr = matchInfo[1];
    }
  }

  // Hack alert: potentially-fragile hard-coding of modification of caster
  // level for paladin and ranger spells. Probably should be handled in
  // classRules somehow, since the calculation of caster level is specified as
  // part of the class, but placing it here seems simpler.
  if(casterGroup == 'P' || casterGroup == 'R')
    expr = '(' + expr + '//2)';

  liquids.forEach(liquid => {
    if(liquid != 'None') {
      let liquidDesc = itemDescription.replaceAll('lvl', expr);
      let liquidName = name.replace('(', ' ' + liquid + ' (');
      rules.addChoice('potions', liquidName);
      rules.defineChoice
        ('notes', 'potions.' + liquidName + ':%{%V!=1?"("+%V+") ":""}' + liquidDesc);
    }
  });

  rules.addChoice('scrolls', name);
  rules.defineChoice
    ('notes', 'scrolls.' + name + ':%{%V!=1?"("+%V+") ":""}' + itemDescription.replaceAll('lvl', expr));

};
// N.B. FRCS uses Teleportation as a descriptor; probably should be a subschool
SRD35.spellRules.KNOWN_DESCRIPTORS = [
  'Acid', 'Air', 'Chaotic', 'Cold', 'Creation', 'Darkness', 'Death', 'Earth',
  'Electricity', 'Evil', 'Fear', 'Fire', 'Force', 'Good', 'Language-Dependent',
  'Lawful', 'Light', 'Mind-Affecting', 'Sonic', 'Teleportation', 'Water'
];
SRD35.spellRules.KNOWN_SUBSCHOOLS = [
  'Calling', 'Charm', 'Compulsion', 'Creation', 'Figment', 'Glamer', 'Healing',
  'Pattern', 'Phantasm', 'Scrying', 'Shadow', 'Summoning', 'Teleportation',
  // Added by Pathfinder
  'Polymorph'
];

/*
 * Defines in #rules# the rules associated with weapon #name#, which requires a
 * #profLevel# proficiency level to use effectively and belongs to weapon
 * category #category# (one of '1h', '2h', 'Li', 'R', 'Un' or their spelled-out
 * equivalents). The weapon does #damage# HP on a successful attack and
 * threatens x#critMultiplier# (default 2) damage on a roll of #threat# (default
 * 20). If specified, the weapon can be used as a ranged weapon with a range
 * increment of #range# feet. #properties# lists any additional properties of
 * the weapon, such as "Thrown" or "Reach".
 */
SRD35.weaponRules = function(
  rules, name, profLevel, category, damage, threat, critMultiplier, range,
  properties
) {

  if(!name) {
    console.log('Bad name for weapon  "' + name + '"');
    return;
  }
  if(typeof profLevel != 'string' ||
     !profLevel.match(/^(unarmed|simple|martial|exotic)$/i)) {
    console.log('Bad proficiency level "' + profLevel + '" for weapon ' + name);
    return;
  }
  if(typeof category != 'string' ||
     !category.match(/^(one-handed|two-handed|light|ranged|unarmed)$/i)) {
    console.log('Bad category "' + category + '" for weapon ' + name);
    return;
  }
  let matchInfo =
    (damage + '').match(/^(((\d*d)?\d+)([-+]\d+)?)(\/(((\d*d)?\d+)([-+]\d+)?))?$/);
  if(!matchInfo && !damage.match(/^(None|\d)$/)) {
    console.log('Bad damage "' + damage + '" for weapon ' + name);
    return;
  }
  if(threat && typeof threat != 'number') {
    console.log('Bad threat "' + threat + '" for weapon ' + name);
  }
  if(critMultiplier && typeof critMultiplier != 'number') {
    console.log('Bad critMultiplier "' + critMultiplier + '" for weapon ' + name);
  }
  if(range && typeof range != 'number') {
    console.log('Bad range "' + range + '" for weapon ' + name);
  }
  if(properties == null)
    properties = []; // TODO: backwards compatibility - remove
  if(!Array.isArray(properties)) {
    console.log('Bad properties "' + properties + '" for weapon ' + name);
    properties = [];
  }
  properties.forEach(p => {
    if(!SRD35.weaponRules.KNOWN_PROPERTIES.includes(p))
      console.log('Unrecognized property "' + p + '" for weapon ' + name);
  });

  profLevel = profLevel.toLowerCase();
  category = category.toLowerCase();
  if(!threat)
    threat = 20;
  if(!critMultiplier)
    critMultiplier = 2;

  let prefix =
    name.charAt(0).toLowerCase() + name.substring(1).replaceAll(' ', '');
  let firstDamage = matchInfo ? matchInfo[1] : damage;
  let secondDamage = matchInfo ? matchInfo[6] : null;
  let weaponName = 'weapons.' + name;
  let attackBase = category == 'ranged' ? 'rangedAttack' : 'meleeAttack';

  let rangeVar = !range ? null : secondDamage ? 7 : damage=='None' ? 4 : 5;
  let threatVar = secondDamage ? 6 : 4;

  let format = '%V (%1 %2%3';
  if(secondDamage)
    format += '/%4%5';
  if(damage != 'None')
    format += ' x' + critMultiplier + '@%' + threatVar;
  if(range)
    format += ' R%' + rangeVar + "'";
  format += ')';
  rules.defineChoice('notes', weaponName + ':' + format);

  rules.defineRule(prefix + 'AttackModifier',
    'weapons.' + name, '?', null,
    attackBase, '=', null
  );
  if(name.includes('Sling') || properties.includes('Thrown'))
    rules.defineRule
      (prefix + 'AttackModifier', 'combatNotes.accurate', '+', '1');
  if(name.startsWith('Composite')) {
   let m = name.match(/\+(\d+)\s+Str\s+bonus/);
    rules.defineRule(prefix + 'AttackModifier',
      'strengthModifier', '+', 'source < ' + (m ? m[1] : 0) + ' ? -2 : null'
    );
  }
  rules.defineRule(weaponName + '.1',
    prefix + 'AttackModifier', '=', 'source >= 0 ? "+" + source : source'
  );

  rules.defineRule(prefix + 'DamageModifier', 'weapons.' + name, '?', null);
  if(name.match(/Arquebus|Blowgun|Crossbow|Dartgun|Gun|Net/))
    rules.defineRule(prefix + 'DamageModifier',
      'combatNotes.strengthDamageAdjustment', '=', '0'
    );
  else if(name.startsWith('Composite')) {
    let m = name.match(/\+(\d+)\s+Str\s+bonus/);
    rules.defineRule(prefix + 'DamageModifier',
      'combatNotes.strengthDamageAdjustment', '=', 'Math.min(source, ' + (m ? m[1] : 0)  + ')'
    );
  } else if(name.match(/Longbow|Shortbow/))
    rules.defineRule(prefix + 'DamageModifier',
      'combatNotes.strengthDamageAdjustment', '=', 'source < 0 ? source : 0'
    );
  else if(category.match(/(one|two)-handed/))
    rules.defineRule(prefix + 'DamageModifier',
      'combatNotes.strengthDamageAdjustment', '=', null,
      'combatNotes.two-HandedWieldDamageAdjustment', '+', null
    );
  else
    rules.defineRule(prefix + 'DamageModifier',
      'combatNotes.strengthDamageAdjustment', '=', null
    );
  if(firstDamage.match(/[-+]/)) {
    let bump = firstDamage.replace(/^[^-+]*/, '');
    firstDamage = firstDamage.replace(bump, '');
    rules.defineRule(prefix + 'DamageModifier', '', '+', bump);
  }
  rules.defineRule(prefix + 'DamageDice',
    'weapons.' + name, '?', null,
    '', '=', '"' + firstDamage + '"',
    'features.Small', '=', '"' + SRD35.SMALL_DAMAGE[firstDamage] + '"',
    'features.Large', '=', '"' + SRD35.LARGE_DAMAGE[firstDamage] + '"'
  );
  if(category == 'unarmed')
    rules.defineRule
      (prefix + 'DamageDice', 'combatNotes.unarmedStrike', '=', null);
  rules.defineRule(weaponName + '.2', prefix + 'DamageDice', '=', null);
  rules.defineRule(weaponName + '.3',
    prefix + 'DamageModifier', '=', 'source>0 ? "+" + source : source==0 ? "" : source'
  );

  if(secondDamage) {
    secondDamage = secondDamage.replace(/[-+].*/, '');
    // NOTE: Ignoring 2nd mod different from 1st, e.g. d6+2/d6
    rules.defineRule(prefix + 'DamageDice2',
      'weapons.' + name, '?', null,
      '', '=', '"' + secondDamage + '"',
      'features.Small', '=', '"'+SRD35.SMALL_DAMAGE[secondDamage]+'"',
      'features.Large', '=', '"'+SRD35.LARGE_DAMAGE[secondDamage]+'"'
    );
    rules.defineRule(weaponName + '.4', prefix + 'DamageDice2', '=', null);
    rules.defineRule(weaponName + '.5',
      prefix + 'DamageModifier', '=', 'source>0 ? "+" + source : source==0 ? "" : source'
    );
  }

  rules.defineRule(prefix + 'ThreatRange', 'weapons.' + name, '=', 21 - threat);
  rules.defineRule
    (weaponName + '.' + threatVar, prefix + 'ThreatRange', '=', '21 - source');

  if(range) {
    rules.defineRule(prefix + 'Range', 'weapons.' + name, '=', range);
    // Hack for Pathfinder, which has different effects of Far Shot
    if(rules.plugin && rules.plugin.FEATURES && rules.plugin.FEATURES['Far Shot'] == SRD35.FEATURES['Far Shot'])
      rules.defineRule(prefix + 'Range',
        'combatNotes.farShot', '*', properties.includes('Projectile') ? '1.5' : '2'
      );
    rules.defineRule(weaponName + '.' + rangeVar, prefix + 'Range', '=', null);
  }

  if(category == 'light' || category == 'unarmed' ||
     name.match(/^(rapier|whip|spiked\schain)$/i)) {
    rules.defineRule('finesseAttackBonus',
      'combatNotes.weaponFinesse', '?', null,
      'dexterityModifier', '=', null,
      'strengthModifier', '+', '-source',
      '', '^', '0'
    );
    rules.defineRule
      (prefix + 'AttackModifier', 'finesseAttackBonus', '+=', null);
  }

  rules.defineRule(prefix + 'AttackModifier',
    'weapons.' + name, '?', null,
    'combatNotes.towerShieldPenalty', '+', null,
    'combatNotes.unproficientArmorPenalty', '+', null,
    'combatNotes.unproficientShieldPenalty', '+', null,
    'combatNotes.unproficientWeaponPenalty.' + name, '+', null
  );
  rules.defineChoice('notes',
    'combatNotes.unproficientWeaponPenalty.' + name + ':%V attack'
  );
  if(category != 'unarmed') {
    rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name,
      'weapons.' + name, '=', '-4',
      'weaponProficiency.' + name, '^', '0'
    );
    if(profLevel == 'martial')
      rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name,
        'weaponProficiency.Martial Weapons', '^', '0'
      );
    else if(profLevel == 'simple')
      rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name,
        'weaponProficiency.Simple Weapons', '^', '0'
      );
    if(profLevel == 'exotic') {
      rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name + '.1',
        'weaponFamiliarity.' + name, '?', null,
        'weaponProficiency.Martial Weapons', '=', '1'
      );
      rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name,
        'combatNotes.unproficientWeaponPenalty.' + name + '.1', '^', '0'
      );
    } else if(profLevel == 'martial') {
      rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name + '.1',
        'weaponFamiliarity.' + name, '?', null,
        'weaponProficiency.Simple Weapons', '=', '1'
      );
      rules.defineRule('combatNotes.unproficientWeaponPenalty.' + name,
        'combatNotes.unproficientWeaponPenalty.' + name + '.1', '^', '0'
      );
    }
  }

  if(category == 'two-handed') {
    rules.defineChoice('notes',
      'combatNotes.two-handedWeaponWithBucklerPenalty:-1 attack',
      'combatNotes.two-handedWeaponWithBucklerPenalty-1:Negates shield bonus to Armor Class'
    );
    rules.defineRule('combatNotes.two-handedWeaponWithBucklerPenalty',
      'shield', '?', 'source == "Buckler"',
      'weapons.' + name, '=', '1'
    );
    rules.defineRule('combatNotes.two-handedWeaponWithBucklerPenalty-1',
      'combatNotes.two-handedWeaponWithBucklerPenalty', '=', '1'
    );
    rules.defineRule(prefix + 'AttackModifier',
      'combatNotes.two-handedWeaponWithBucklerPenalty', '+', '-1'
    );
    QuilvynRules.prerequisiteRules
      (rules, 'validation', 'two-handedWeapon', 'weapons.' + name,
       'shield =~ \'Buckler|None\'');
  }

  rules.defineRule('ownedWeapons.' + name, 'weapons.' + name, '=', '1');

  // Give specific weapons modifiers as the base weapon, e.g., "Composite
  // Longbow (+3 Str bonus)" gets Composite Longbow modifiers
  if(name.includes('(')) {
    let baseWeapon = name.replace(/\s*\(.*\)/, '');
    let baseNoSpace = baseWeapon.replaceAll(' ', '');
    rules.defineRule(prefix + 'AttackModifier',
      'combatNotes.goodies' + baseNoSpace, '+', null,
      'combatNotes.goodiesMasterwork' + baseNoSpace, '+', null,
      'combatNotes.greaterWeaponFocus(' + baseNoSpace + ')', '+', '1',
      'combatNotes.weaponFocus(' + baseNoSpace + ')', '+', '1'
    );
    rules.defineRule(prefix + 'DamageModifier',
      'combatNotes.goodies' + baseNoSpace, '+', null,
      'combatNotes.greaterWeaponSpecialization(' + baseNoSpace + ')', '+', '2',
      'combatNotes.weaponSpecialization(' + baseNoSpace + ')', '+', '2'
    );
    rules.defineRule(prefix + 'ThreatRange',
      'combatNotes.improvedCritical(' + baseNoSpace + ')', '*', '2'
    );
    rules.defineRule
      ('ownedWeapons.' + baseWeapon, 'weapons.' + name, '=', null);
  }

  if(profLevel == "martial")
    rules.addChoice('martialWeapons', name, '');
  else if(profLevel == "exotic")
    rules.addChoice('exoticWeapons', name, '');

};
SRD35.weaponRules.KNOWN_PROPERTIES = [
  'Double', 'Projectile', 'Reach', 'Thrown'
];

/*
 * Defines in #rules# the rules to grant the spells listed in #spellList# when
 * feature #feature# is acquired. #spellType# contains the spell group,
 * #spellAbility# the associated ability, and #levelAttr# the related
 * character level. If non-null, #spellDC# specifies the expression for
 * computing the DC for the spell; an empty string indicates that standard
 * DC computation (10 + ability modifier + spell level). Each element of
 * #spellList# has the format "[min level:]spell name[,spell name...]". If min
 * level is provided, the spells listed in that element are not acquired until
 * the character's value of #levelAttr# reaches that level.
 */
SRD35.featureSpells = function(
  rules, feature, spellType, spellAbility, levelAttr, spellDC, spellList
) {

  let allSpells = rules.getChoices('spells');

  spellList.forEach(spellNames => {
    let minLevel = 1;
    if(spellNames.match(/^\d+:/)) {
      minLevel = +spellNames.split(':')[0];
      spellNames = spellNames.split(':')[1];
    }
    spellNames.split(',').forEach(name => {
      let spells = QuilvynUtils.getKeys(allSpells, '^' + name + '\\(');
      if(spells.length == 0) {
        console.log('Unknown spell "' + name + '" for feature ' + feature);
      } else {
        let spellAttrs = allSpells[spells[0]];
        let spellDescription =
          QuilvynUtils.getAttrValue(spellAttrs, 'Description');
        // Spell level can vary for different classes, and we don't have the
        // info here to determine which is correct. At this point, we just use
        // whichever level appears most often in the original spell definition.
        let spellLevels = spells.map(x => +x.match(/\(\D+(\d)/)[1]);
        // Clever mode method from https://stackoverflow.com/questions/1053843/get-the-element-with-the-highest-occurrence-in-an-array
        let spellLevel =
          spellLevels.sort((a,b) =>
            spellLevels.filter(v => v===a).length -
            spellLevels.filter(v => v===b).length
          ).pop();
        let spellSchool = QuilvynUtils.getAttrValue(spellAttrs, 'School');
        let schoolAbbr = (spellSchool || 'Universal').substring(0, 4);
        let fullName =
          name + '(' + spellType + spellLevel + ' ' + schoolAbbr + ')';
        SRD35.spellRules(
          rules, fullName, spellSchool, spellType, spellLevel, spellDescription,
          false
        );
        rules.defineRule
          ('spells.' + fullName, 'features.' + feature, '=', null);
        if(minLevel > 1)
          rules.defineRule
            ('spells.' + fullName, levelAttr, '?', 'source>=' + minLevel);
      }
    });
  });

};

/*
 * Parallel function to QuilvynRules.spellSlotRules that performs the same
 * steps for spellsAvailable; should be merged when QuilvynRules is updated.
 * Defines in #rules# the rules required to allocate the list of spells
 * available #spellsAvailable# to the character. #levelAttr# is the name of the
 * attribute that holds the character's level for acquiring these spells. Each
 * element of #spellsAvailable# has the format
 * "type:count@level[;count@level...]", where type indicates the spell type and
 * level (e.g., "C0") and each count/level pair gives the number of that type
 * of spell acquired at the given level.
 */
SRD35.spellsAvailableRules = function(rules, levelAttr, spellsAvailable) {
  spellsAvailable.forEach(s => {
    let pieces = s.split(/[:;]/);
    for(let i = 1; i < pieces.length; i++) {
      let matchInfo = pieces[i].match(/^(\d+)@(\d+)$/);
      if(!matchInfo) {
        console.log('Bad spells available "' + pieces[i] + '"');
        pieces[i] = '';
      } else {
        pieces[i] = 'source>=' + matchInfo[2] + ' ? ' + matchInfo[1] + ' : ';
      }
    }
    if(pieces[1].startsWith('source>=1 ?'))
      pieces[1] = pieces[1].replace('source>=1 ? ', '').replace(' : ', '');
    else
      pieces[1] += 'null';
    rules.defineRule('spellsAvailable.' + pieces.shift(),
      levelAttr, '+=', pieces.reverse().join('')
    );
  });
};

/*
 * Returns an object that contains all the choices for #name# previously
 * defined for this rule set via addChoice.
 */
SRD35.getChoices = function(name) {
  return this.choices[name == 'classs' ? 'levels' : name];
};

/*
 * Returns the dictionary of attribute formats associated with character sheet
 * format #viewer# in #rules#.
 */
SRD35.getFormats = function(rules, viewer) {
  let format;
  let formats = rules.getChoices('notes');
  let result = {};
  let matchInfo;
  if(viewer == 'Collected Notes') {
    for(format in formats) {
      result[format] = formats[format];
      if((matchInfo = format.match(/Notes\.(.*)$/)) != null) {
        let feature = matchInfo[1];
        feature = feature.charAt(0).toUpperCase() + feature.substring(1).replace(/([A-Z(])/g, ' $1');
        formats['features.' + feature] = formats[format];
      }
    }
  } else if(viewer == 'Compact') {
    for(format in formats) {
      if(!format.startsWith('spells.'))
        result[format] = formats[format];
    }
  } else if(viewer == 'Stat Block') {
    result.baseAttack = '%S';
    result.grappleAttack = '%S';
    result.initiative = '%S';
    ['Fortitude', 'Reflex', 'Will'].forEach(save => {
      result['save.' + save] = '%S';
    });
    for(let s in rules.getChoices('skills')) {
      result['skillModifier.' + s] = '%S';
    }
    for(let w in rules.getChoices('weapons')) {
      let weapon = 'weapons.' + w;
      result[weapon] = formats[weapon]
        .replace('(%1 ', '%1 (').replace('/', ',')
        .replace(/ x(\d+)@%(\d+)/, '%{($1>2 ? "/x$1" : "")}%{%$2<20 ? ($1>2 ? "@" : "/") + "%$2-20" : ""}');
    }
  } else {
    result = formats;
  }
  return result;
};

/* Returns an ObjectViewer loaded with the available character sheet formats. */
SRD35.createViewers = function(rules, viewers) {
  for(let i = 0; i < viewers.length; i++) {
    let name = viewers[i];
    let viewer = new ObjectViewer();
    if(name == 'Compact') {
      viewer.addElements(
        {name: '_top', separator: '\n'},
          {name: 'Section 1', within: '_top', separator: '; '},
            {name: 'Identity', within: 'Section 1', format: '%V',
             separator: ''},
              {name: 'Name', within: 'Identity', format: '<b>%V</b>'},
              {name: 'Gender', within: 'Identity', format: ' -- <b>%V</b>'},
              {name: 'Race', within: 'Identity', format: ' <b>%V</b>'},
              {name: 'Levels', within: 'Identity', format: ' <b>%V</b>',
               separator: '/'},
            {name: 'Hit Points', within: 'Section 1', format: '<b>HP</b> %V'},
            {name: 'Initiative', within: 'Section 1', format: '<b>Init</b> %V'},
            {name: 'Speeds', within: 'Section 1', format: '%V', separator: ''},
              {name: 'Speed', within: 'Speeds', format: '<b>Speed</b> %V'},
              {name: 'Run Speed', within: 'Speeds', format: '/%V'},
            {name: 'ACs', within: 'Section 1',
             format: '<b>AC/Touch/Flat</b> %V', separator: '/'},
              {name: 'Armor Class', within: 'ACs', format: '%V'},
              {name: 'Armor Class Touch', within: 'ACs', format: '%V'},
              {name: 'Armor Class Flat Footed', within: 'ACs', format: '%V'},
            {name: 'Damage Reduction', within: 'Section 1',
             format: '<b>DR</b> %V', separator:'; '},
            {name: 'Weapons', within: 'Section 1', format: '<b>%N</b> %V',
             separator: '; '},
            {name: 'Alignment', within: 'Section 1', format: '<b>Ali</b> %V'},
            {name: 'Save', within: 'Section 1', separator: '; '},
            {name: 'Spell Resistance', within: 'Section 1', format:
             '<b>SR</b> %V'},
            {name: 'Resistance', within: 'Section 1', format:
             '<b>ER</b> %V', separator: '; '},
            {name: 'Abilities', within: 'Section 1',
             format: '<b>Str/Int/Wis/Dex/Con/Cha</b> %V', separator: '/'},
              {name: 'Strength', within: 'Abilities', format: '%V'},
              {name: 'Dexterity', within: 'Abilities', format: '%V'},
              {name: 'Constitution', within: 'Abilities', format: '%V'},
              {name: 'Intelligence', within: 'Abilities', format: '%V'},
              {name: 'Wisdom', within: 'Abilities', format: '%V'},
              {name: 'Charisma', within: 'Abilities', format: '%V'},
          {name: 'Section 2', within: '_top', separator: '; '},
            {name: 'Skill Modifier', within: 'Section 2', separator: '; '},
            {name: 'Feats', within: 'Section 2', separator: '; '},
            {name: 'Languages', within: 'Section 2', separator: '; '},
            {name: 'Spells', within: 'Section 2', separator: '; '},
            {name: 'Spell Difficulty Class', within: 'Section 2',
             separator: '; '},
            {name: 'Potions', within: 'Section 2', separator: '; '},
            {name: 'Scrolls', within: 'Section 2', separator: '; '},
            {name: 'Notes', within: 'Section 2'},
            {name: 'Hidden Notes', within: 'Section 2', format: '%V'}
      );
    } else if(name == 'Collected Notes' || name == 'Standard') {
      let innerSep = null;
      let listSep = '; ';
      let noteSep = listSep;
      noteSep = '\n';
      let outerSep = '\n';
      viewer.addElements(
        {name: '_top', borders: 1, separator: '\n'},
        {name: 'Header', within: '_top', separator: ''},
          {name: 'Image Url', within: 'Header', format: '<img src="%V" alt="No Image" style="height:75px; vertical-align:middle"/>&nbsp;&nbsp;'},
          {name: 'Name', within: 'Header', format: '<b>%V</b> &mdash;'},
          {name: 'Gender', within: 'Header', format: ' <b>%V</b>'},
          {name: 'Race', within: 'Header', format: ' <b>%V</b>'},
          {name: 'Levels', within: 'Header', format: ' <b>%V</b>',
           separator: '/'},
        {name: 'Attributes', within: '_top', separator: outerSep},
          {name: 'Abilities', within: 'Attributes', separator: innerSep},
            {name: 'Strength', within: 'Abilities'},
            {name: 'Dexterity', within: 'Abilities'},
            {name: 'Constitution', within: 'Abilities'},
            {name: 'Intelligence', within: 'Abilities'},
            {name: 'Wisdom', within: 'Abilities'},
            {name: 'Charisma', within: 'Abilities'},
          {name: 'Description', within: 'Attributes', separator: innerSep},
            {name: 'Alignment', within: 'Description'},
            {name: 'DeityInfo', within: 'Description', separator: ''},
              {name: 'Deity', within: 'DeityInfo'},
              {name: 'Deity Alignment', within: 'DeityInfo', format:' (%V)'},
            {name: 'Origin', within: 'Description'},
            {name: 'Player', within: 'Description'},
          {name: 'AbilityStats', within: 'Attributes', separator: innerSep},
            {name: 'ExperienceInfo', within: 'AbilityStats', separator: ''},
              {name: 'Experience', within: 'ExperienceInfo'},
              {name: 'Experience Needed', within: 'ExperienceInfo',
               format: '/%V'},
            {name: 'Level', within: 'AbilityStats'},
            {name: 'Size', within: 'AbilityStats'},
            {name: 'SpeedInfo', within: 'AbilityStats', separator: ''},
              {name: 'Speed', within: 'SpeedInfo',
               format: '<b>Speed/Run</b>: %V'},
              {name: 'Run Speed', within: 'SpeedInfo', format: '/%V'},
            {name: 'LoadInfo', within: 'AbilityStats', separator: ''},
              {name: 'Load Light', within: 'LoadInfo',
               format: '<b>Light/Med/Max Load:</b> %V'},
              {name: 'Load Medium', within: 'LoadInfo', format: '/%V'},
              {name: 'Load Max', within: 'LoadInfo', format: '/%V'}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
          {name: 'Ability Notes', within: 'Attributes', separator: noteSep}
        );
      }
      viewer.addElements(
        {name: 'FeaturesAndSkills', within: '_top', separator: outerSep,
         format: '<b>Features/Skills</b><br/>%V'},
          {name: 'FeaturePart', within: 'FeaturesAndSkills', separator: '\n'},
            {name: 'FeatStats', within: 'FeaturePart', separator: innerSep},
              {name: 'Feat Count', within: 'FeatStats', separator: listSep},
              {name: 'Selectable Feature Count', within: 'FeatStats',
               separator: listSep},
            {name: 'FeatLists', within: 'FeaturePart', separator: innerSep},
              {name: 'Feats', within: 'FeatLists', separator: listSep}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
            {name: 'Feature Notes', within: 'FeaturePart', separator: noteSep}
        );
      }
      viewer.addElements(
          {name: 'SkillPart', within: 'FeaturesAndSkills', separator: '\n'},
            {name: 'SkillStats', within: 'SkillPart', separator: ''},
              {name: 'Skill Points', within: 'SkillStats', format: '<b>Skills</b> (%V points'},
              {name: 'Max Allowed Skill Allocation', within: 'SkillStats', format: ', max %V each):'},
            {name: 'Skills', within: 'SkillPart', columns: '3LE', format: '%V', separator: null},
            {name: 'Languages', within: 'SkillPart', separator: listSep}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
            {name: 'Skill Notes', within: 'SkillPart', separator:noteSep}
        );
      }
      viewer.addElements(
        {name: 'Combat', within: '_top', separator: outerSep,
         format: '<b>Combat</b><br/>%V'},
          {name: 'CombatPart', within: 'Combat', separator: '\n'},
            {name: 'CombatStats', within: 'CombatPart', separator: innerSep},
              {name: 'Hit Points', within: 'CombatStats'},
              {name: 'Initiative', within: 'CombatStats'},
              {name: 'ACs', within: 'CombatStats',
               format: '<b>AC/Touch/Flat</b>: %V', separator: '/'},
                {name: 'Armor Class', within: 'ACs', format: '%V'},
                {name: 'Armor Class Touch', within: 'ACs', format: '%V'},
                {name: 'Armor Class Flat Footed', within: 'ACs', format: '%V'},
              {name: 'Damage Reduction', within: 'CombatStats',
               separator: listSep},
              {name: 'Attacks Per Round', within: 'CombatStats'},
              {name: 'AttackInfo', within: 'CombatStats', separator: ''},
                {name: 'Base Attack', within: 'AttackInfo',
                 format: '<b>Base/Melee/Ranged Attack</b>: %V'},
                {name: 'Melee Attack', within: 'AttackInfo', format: '/%V'},
                {name: 'Ranged Attack', within: 'AttackInfo', format: '/%V'},
            {name: 'Proficiencies', within: 'CombatPart', separator: innerSep},
              {name: 'Armor Proficiency', within: 'Proficiencies',
               separator: '; '},
              {name: 'Weapon Proficiency', within: 'Proficiencies',
               separator: '; '},
            {name: 'Gear', within: 'CombatPart', separator: innerSep},
              {name: 'Armor', within: 'Gear'},
              {name: 'Shield', within: 'Gear'},
              {name: 'Weapons', within: 'Gear', separator: listSep}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
            {name: 'Combat Notes', within: 'CombatPart', separator: noteSep}
        );
      }
      viewer.addElements(
            {name: 'SavesAndResistance', within: 'CombatPart',
             separator: innerSep},
              {name: 'Save', within: 'SavesAndResistance', separator: listSep},
              {name: 'Spell Resistance', within: 'SavesAndResistance'},
              {name: 'Resistance', within: 'SavesAndResistance',
               separator: listSep}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
            {name: 'Save Notes', within: 'CombatPart', separator: noteSep}
        );
      }
      viewer.addElements(
        {name: 'Magic', within: '_top', separator: outerSep,
         format: '<b>Magic</b><br/>%V'},
          {name: 'SpellPart', within: 'Magic', separator: '\n'},
            {name: 'SpellStats', within: 'SpellPart', separator: innerSep},
              {name: 'Spells Available', within: 'SpellStats',
               separator:listSep, format: '<b>Spells Known/Prepared</b>: %V'},
              {name: 'Spell Slots', within: 'SpellStats', separator:listSep},
              {name: 'Spell Points', within: 'SpellStats'},
              {name: 'Spell Difficulty Class', within: 'SpellStats',
               format: '<b>Spell DC</b>: %V', separator: listSep},
          {name: 'Spells', within: 'Magic', columns: '1L',
           format: '<b>Spells</b>:<br/>%V', separator: null},
          {name: 'Potions', within: 'Magic', columns: '1L',
           format: '<b>Potions/Oils</b>:<br/>%V', separator: null},
          {name: 'Scrolls', within: 'Magic', columns: '1L',
           format: '<b>Scrolls</b>:<br/>%V', separator: null}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
          {name: 'Magic Notes', within: 'Magic', separator: noteSep}
        );
      }
      viewer.addElements(
        {name: 'Companion Area', within: '_top', separator: outerSep,
         format: '<b>Companions</b><br/>%V'},
          {name: 'CompanionPart', within: 'Companion Area', separator: '\n'},
            {name: 'CompanionInfo', within: 'CompanionPart', separator: ' '},
              {name: 'Animal Companion', within: 'CompanionInfo',
               separator: ' '},
              {name: 'Animal Companion Name', within: 'CompanionInfo',
               format: '"%V"'},
            {name: 'CompanionAbilities', within: 'CompanionPart',
             separator: innerSep},
              {name: 'Animal Companion Stats.Str', within: 'CompanionAbilities',
               format: '<b>Str</b>: %V'},
              {name: 'Animal Companion Stats.Dex', within: 'CompanionAbilities',
               format: '<b>Dex</b>: %V'},
              {name: 'Animal Companion Stats.Con', within: 'CompanionAbilities',
               format: '<b>Con</b>: %V'},
              {name: 'Animal Companion Stats.Int', within: 'CompanionAbilities',
               format: '<b>Int</b>: %V'},
              {name: 'Animal Companion Stats.Wis', within: 'CompanionAbilities',
               format: '<b>Wis</b>: %V'},
              {name: 'Animal Companion Stats.Cha', within: 'CompanionAbilities',
               format: '<b>Cha</b>: %V'},
              {name: 'Animal Companion Stats.Size', within:'CompanionAbilities',
               format: '<b>Size</b>: %V'},
              {name: 'Animal Companion Stats.Speed',within:'CompanionAbilities',
               format: '<b>Speed</b>: %V'},
              {name: 'Animal Companion Stats.Tricks', within:'CompanionAbilities',
               format: '<b>Tricks</b>: %V'},
            {name: 'CompanionCombat', within: 'CompanionPart',
             separator: innerSep},
              {name: 'CompanionHDandHP', within: 'CompanionCombat',
               format: '<b>HD/HP</b>: %V', separator: '/'},
                {name: 'Animal Companion Stats.HD', within: 'CompanionHDandHP',
                 format: '%V'},
                {name: 'Animal Companion Stats.HP', within: 'CompanionHDandHP',
                 format: '%V'},
              {name: 'Animal Companion Stats.Initiative',
               within: 'CompanionCombat', format: '<b>Init</b>: %V'},
              {name: 'Animal Companion Stats.AC', within: 'CompanionCombat',
               format: '<b>AC</b>: %V'},
              {name: 'Animal Companion Stats.Melee', within: 'CompanionCombat',
               format: '<b>Attack</b>: %V'},
              {name: 'CompanionSaves', within: 'CompanionCombat',
               format: '<b>Fort/Ref/Will</b>: %V', separator: '/'},
                {name: 'Animal Companion Stats.Save Fort',
                 within: 'CompanionSaves', format: '%V'},
                {name: 'Animal Companion Stats.Save Ref',
                 within: 'CompanionSaves', format: '%V'},
                {name: 'Animal Companion Stats.Save Will',
                 within: 'CompanionSaves', format: '%V'},
              {name: 'Animal Companion Stats.SR', within: 'CompanionCombat',
               format: '<b>SR</b>: %V'},
            {name: 'Animal Companion Features', within: 'CompanionPart',
             separator: listSep},
          {name: 'FamiliarPart', within: 'Companion Area', separator: '\n'},
            {name: 'FamiliarInfo', within: 'FamiliarPart', separator: ' '},
              {name: 'Familiar Enhancement', within: 'FamiliarInfo',
               format: '<b>%V</b>'},
              {name: 'Familiar', within: 'FamiliarInfo', separator: ' '},
              {name: 'Familiar Name', within: 'FamiliarInfo', format: '"%V"'},
            {name: 'FamiliarAbilities', within: 'FamiliarPart',
             separator: innerSep},
              {name: 'Familiar Stats.Str', within: 'FamiliarAbilities',
               format: '<b>Str</b>: %V'},
              {name: 'Familiar Stats.Dex', within: 'FamiliarAbilities',
               format: '<b>Dex</b>: %V'},
              {name: 'Familiar Stats.Con', within: 'FamiliarAbilities',
               format: '<b>Con</b>: %V'},
              {name: 'Familiar Stats.Int', within: 'FamiliarAbilities',
               format: '<b>Int</b>: %V'},
              {name: 'Familiar Stats.Wis', within: 'FamiliarAbilities',
               format: '<b>Wis</b>: %V'},
              {name: 'Familiar Stats.Cha', within: 'FamiliarAbilities',
               format: '<b>Cha</b>: %V'},
              {name: 'Familiar Stats.Size', within:'FamiliarAbilities',
               format: '<b>Size</b>: %V'},
              {name: 'Familiar Stats.Speed', within: 'FamiliarAbilities',
               format: '<b>Speed</b>: %V'},
            {name: 'FamiliarCombat', within: 'FamiliarPart',
             separator: innerSep},
              {name: 'FamiliarHDandHP', within: 'FamiliarCombat',
               format: '<b>HD/HP</b>: %V', separator: '/'},
                {name: 'Familiar Stats.HD', within: 'FamiliarHDandHP',
                 format: '%V'},
                {name: 'Familiar Stats.HP', within: 'FamiliarHDandHP',
                 format: '%V'},
              {name: 'Familiar Stats.Initiative', within: 'FamiliarCombat',
               format: '<b>Init</b>: %V'},
              {name: 'Familiar Stats.AC', within: 'FamiliarCombat',
               format: '<b>AC</b>: %V'},
              {name: 'Familiar Stats.Melee', within: 'FamiliarCombat',
               format: '<b>Attack</b>: %V'},
              {name: 'FamiliarSaves', within: 'FamiliarCombat',
               format: '<b>Fort/Ref/Will</b>: %V', separator: '/'},
                {name: 'Familiar Stats.Save Fort', within: 'FamiliarSaves',
                 format: '%V'},
                {name: 'Familiar Stats.Save Ref', within: 'FamiliarSaves',
                 format: '%V'},
                {name: 'Familiar Stats.Save Will', within: 'FamiliarSaves',
                 format: '%V'},
              {name: 'Familiar Stats.SR', within: 'FamiliarCombat',
               format: '<b>SR</b>: %V'},
            {name: 'Familiar Features', within: 'FamiliarPart',
             separator: listSep}
      );
      if(name != 'Collected Notes') {
        viewer.addElements(
            {name: 'Companion Notes', within: 'Companion Area',
             separator: noteSep}
        );
      }
      viewer.addElements(
        {name: 'Notes Area', within: '_top', separator: outerSep,
         format: '<b>Notes</b><br/>%V'},
          {name: 'NotesPart', within: 'Notes Area', separator: '\n'}
      );
      if(name == 'Collected Notes') {
        viewer.addElements(
            {name: 'AllNotes', within: 'NotesPart', separator: '\n', columns: "1L"},
              {name: 'Ability Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Feature Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Skill Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Combat Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Save Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Save Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Magic Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"},
              {name: 'Companion Notes', within: 'AllNotes', separator: null, columns: "1L", format: "%V"}
        );
      }
      viewer.addElements(
            {name: 'Notes', within: 'NotesPart', format: '%V'},
            {name: 'Hidden Notes', within: 'NotesPart', format: '%V'},
          {name: 'ValidationPart', within: 'Notes Area', separator: '\n'},
            {name: 'Sanity Notes', within: 'ValidationPart', separator:noteSep},
            {name: 'Validation Notes', within: 'ValidationPart',
             separator: noteSep}
      );
    } else if(name == 'Stat Block') {
      viewer.addElements(
        {name: '_top', separator: '\n', columns: '1L'},
          {name: 'Name', within: '_top', format: '<div style="font-size:2em"><b>%V</b></div>'},
          {name: 'GenderRaceAndLevels', within: '_top', separator: ' '},
            {name: 'Gender', within: 'GenderRaceAndLevels', format: '%V'},
            {name: 'Race', within: 'GenderRaceAndLevels', format: '%V'},
            {name: 'Levels', within: 'GenderRaceAndLevels', format: '%V', separator: '/'},
          {name: 'AlignAndSize', within: '_top', separator: ' '},
            {name: 'Alignment Abbr', within: 'AlignAndSize', format: '%V'},
            {name: 'Size', within: 'AlignAndSize', format: '%V humanoid'},
          {name: 'InitAndSenses', within: '_top', separator: ''},
            {name: 'Initiative', within: 'InitAndSenses', format: '<b>Init</b> %V; <b>Senses</b> '},
            {name: 'Sense Features', within: 'InitAndSenses', format: '%V; '},
            {name: 'Listen', within: 'InitAndSenses', format: 'Listen %V, '},
            {name: 'Spot', within: 'InitAndSenses', format: 'Spot %V'},
          {name: 'Languages', within: '_top', separator: ', ', format: '<b>%N</b> %V'},
          {name: 'Sep1', within: '_top', format: '<hr/>'},
          {name: 'ACs', within: '_top', separator: ''},
            {name: 'Armor Class', within: 'ACs', format: '<b>AC</b> %V'},
            {name: 'Armor Class Touch', within: 'ACs', format: ', touch %V'},
            {name: 'Armor Class Flat Footed', within: 'ACs',
             format: ', flat-footed %V'},
            {name: 'Dodge Features', within: 'ACs', format: '; %V'},
          {name: 'HPandHD', within: '_top', separator: ' '},
            {name: 'Hit Points', within: 'HPandHD', format: '<b>hp</b> %V'},
            {name: 'Level', within: 'HPandHD', format: '(%V HD)'},
          {name: 'Saves', within: '_top', separator: ''},
            {name: 'Save', within: 'Saves', format: '<b>%N</b> %V',
             separator: ', '},
            {name: 'Evasion', within: 'Saves', format: '; %V'},
          {name: 'Sep2', within: '_top', format: '<hr/>'},
          {name: 'Speed', within: '_top', format: '<b>%N</b> %V ft.'},
          {name: 'Weapons', within: '_top', separator: ', ', format: '<b>%N</b> %V'},
          {name: 'Attack', within: '_top', separator: '; '},
            {name: 'Base Attack', within: 'Attack', format: '<b>Base Atk</b> %V'},
            {name: 'Grapple Attack', within: 'Attack', format: '<b>Grp</b> %V'},
          {name: 'Spells', within: '_top', separator: ', ', format: '<b>%N</b> %V'},
          {name: 'Sep3', within: '_top', format: '<hr/>'},
          {name: 'Abilities', within: '_top', separator: ', ', format: '<b>%N</b> %V'},
            {name: 'Strength', within: 'Abilities', format: 'Str %V'},
            {name: 'Dexterity', within: 'Abilities', format: 'Dex %V'},
            {name: 'Constitution', within: 'Abilities', format: 'Con %V'},
            {name: 'Intelligence', within: 'Abilities', format: 'Int %V'},
            {name: 'Wisdom', within: 'Abilities', format: 'Wis %V'},
            {name: 'Charisma', within: 'Abilities', format: 'Cha %V'},
          {name: 'Feats', within: '_top', separator: ', ', format: '<b>%N</b> %V'},
          {name: 'Skill Modifier', within: '_top', separator: ', ', format: '<b>Skills</b> %V'},
          {name: 'Sep4', within: '_top', format: '<hr/>'},
          {name: 'Notes', within: '_top', format: '%V'}
      );
    } else
      continue;
    rules.defineViewer(name, viewer);
  }
};

/*
 * Returns the list of editing elements needed by #choiceRules# to add a #type#
 * item to #rules#.
 */
SRD35.choiceEditorElements = function(rules, type) {
  let abilities = QuilvynUtils.getKeys(SRD35.ABILITIES).sort();
  let oneToTwenty = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  let result = [];
  let zeroToTen = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  if(type == 'Alignment')
    result.push(
      // empty
    );
  else if(type == 'Animal Companion' || type == 'Familiar') {
    let minusFiveToTwenty = [
      -5, -4, -3, -2, -1, 0,
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20
    ];
    let oneToThirtyFive = [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
      31, 32, 33, 34, 35
    ];
    let sizes = ['Diminutive', 'Tiny', 'Small', 'Medium', 'Large', 'Huge'];
    let speeds = [0, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    result.push(
      ['Str', 'Str', 'select-one', oneToThirtyFive],
      ['Dex', 'Dex', 'select-one', oneToThirtyFive],
      ['Con', 'Con', 'select-one', oneToThirtyFive],
      ['Int', 'Int', 'select-one', oneToThirtyFive],
      ['Wis', 'Wis', 'select-one', oneToThirtyFive],
      ['Cha', 'Cha', 'select-one', oneToThirtyFive],
      ['HD', 'Hit Dice', 'select-one', oneToTwenty],
      ['AC', 'Armor Class', 'select-one', oneToTwenty],
      ['Attack', 'Attack Bonus', 'select-one', minusFiveToTwenty],
      ['Dam', 'Damage', 'text', [10, '\\d+d\\d+([-+]\\d+)?(,\\d+d\\d+([-+]\\d+)?)*']],
      ['Size', 'Size', 'select-one', sizes],
      ['Speed', 'Speed', 'select-one', speeds],
      ['Level', 'Min Master Level', 'select-one', oneToTwenty]
    );
  } else if(type == 'Armor' || type == 'Shield') {
    let weights = ['None', 'Light', 'Medium', 'Heavy'];
    let zeroToFifty = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
    let zeroToNegativeTen = [0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10];
    if(type == 'Shield')
      weights.push('Tower');
    result.push(
      ['AC', 'AC Bonus', 'select-one', zeroToTen],
      ['Weight', 'Weight', 'select-one', weights],
      ['Dex', 'Max Dex Bonus', 'select-one', zeroToTen],
      ['Skill', 'Armor Check Penalty', 'select-one', zeroToNegativeTen],
      ['Spell', 'Arcane Spell Failure %', 'select-one', zeroToFifty]
    );
  } else if(['Class', 'NPC', 'Prestige'].includes(type)) {
    result.push(
      ['Require', 'Prerequisite', 'text', [40]],
      ['HitDie', 'Hit Die', 'select-one', ['d4', 'd6', 'd8', 'd10', 'd12']],
      ['Attack', 'Base Attack', 'select-one', ['1', '3/4', '1/2']],
      ['SkillPoints', 'Skill Points/Level', 'select-one', zeroToTen],
      ['Fortitude', 'Fortitude Save', 'select-one', ['1/2', '1/3']],
      ['Reflex', 'Reflex Save', 'select-one', ['1/2', '1/3']],
      ['Will', 'Will Save', 'select-one', ['1/2', '1/3']],
      ['Skills', 'Class Skills', 'text', [40]],
      ['Features', 'Features', 'text', [40]],
      ['Selectables', 'Selectable Features', 'text', [40]],
      ['Languages', 'Languages', 'text', [30]],
      ['CasterLevelArcane', 'Spell Type', 'select-one', ['Arcane', 'Divine']],
      ['SpellAbility', 'Spell Ability', 'select-one', abilities],
      ['SpellSlots', 'Spell Slots', 'text', [40]]
    );
  } else if(type == 'Class Feature') {
    let classes =
      QuilvynUtils.getKeys(rules.getChoices('levels')).concat(
      QuilvynUtils.getKeys(rules.getChoices('prestiges'))).concat(
      QuilvynUtils.getKeys(rules.getChoices('nPCs')));
    result.push(
      ['Class', 'Class', 'select-one', classes],
      ['Level', 'Level', 'select-one', oneToTwenty],
      ['Selectable', 'Selectable Type', 'text', [20]],
      ['Require', 'Prerequisite', 'text', [40]],
      ['Replace', 'Replace', 'text', [40]]
    );
  } else if(type == 'Deity')
    result.push(
      ['Alignment', 'Alignment', 'select-one', QuilvynUtils.getKeys(SRD35.ALIGNMENTS)],
      ['Weapon', 'Favored Weapon', 'text', [30]],
      ['Domain', 'Domains', 'text', [30]]
    );
  else if(type == 'Feat')
    result.push(
      ['Type', 'Type', 'text', [20]],
      ['Require', 'Prerequisite', 'text', [40]],
      ['Imply', 'Implies', 'text', [40]]
    );
  else if(type == 'Feature')
    result.push(
      ['Section', 'Section', 'text', [40]],
      ['Note', 'Note', 'text', [60]]
    );
  else if(type == 'Goody') {
    let effects = ['add', 'lower', 'raise', 'set'];
    result.push(
      ['Pattern', 'Pattern', 'text', [40]],
      ['Effect', 'Effect', 'select-one', effects],
      ['Value', 'Value', 'text', [20]],
      ['Section', 'Section', 'text', [40]],
      ['Note', 'Note', 'text', [60]]
    );
  } else if(type == 'Language')
    result.push(
      // empty
    );
  else if(type == 'Race')
    result.push(
      ['Require', 'Prerequisite', 'text', [40]],
      ['Features', 'Features', 'text', [40]],
      ['Selectables', 'Selectable Features', 'text', [40]],
      ['Languages', 'Languages', 'text', [30]]
    );
  else if(type == 'Race Feature')
    result.push(
      ['Race', 'Race', 'select-one', QuilvynUtils.getKeys(rules.getChoices('races'))],
      ['Level', 'Level', 'select-one', oneToTwenty],
      ['Selectable', 'Selectable Type', 'text', [20]],
      ['Require', 'Prerequisite', 'text', [40]],
      ['Replace', 'Replace', 'text', [40]]
    );
  else if(type == 'School')
    result.push(
      ['Features', 'Features', 'text', [40]]
    );
  else if(type == 'Skill')
    result.push(
      ['Ability', 'Ability', 'select-one', abilities],
      ['Untrained', 'Untrained', 'checkbox', ['']],
      ['Class', 'Class Skill', 'text', [30]],
      ['Synergy', 'Synergy', 'text', [30]]
    );
  else if(type == 'Spell') {
    result.push(
      ['School', 'School', 'select-one', QuilvynUtils.getKeys(rules.getChoices('schools'))],
      ['Level', 'Caster Group and Level', 'text', [15]],
      ['Description', 'Description', 'text', [60]],
      ['Liquid', 'Liquid', 'select-one', ['None', 'Oil', 'Potion']]
    );
  } else if(type == 'Weapon') {
    let twentyToSixteen = [20, 19, 18, 17, 16];
    let twoToFive = [2, 3, 4, 5];
    let zeroToOneFifty =
     [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150];
    result.push(
      ['Level', 'Group', 'select-one', ['Unarmed', 'Simple', 'Martial', 'Exotic']],
      ['Category', 'Category', 'select-one',
       ['Unarmed', 'Light', 'One-Handed', 'Two-Handed', 'Ranged']],
      ['Damage', 'Damage', 'select-one',
       QuilvynUtils.getKeys(SRD35.LARGE_DAMAGE).sort((a,b) => {
         let aCount = a.charAt(0) != 'd' ? +a.charAt(0) : 1;
         let bCount = b.charAt(0) != 'd' ? +b.charAt(0) : 1;
         let aFaces = a.split('d')[1];
         let bFaces = b.split('d')[1];
         return a=='None' ? -1 :
                b=='None' ? 1 :
                (aCount - bCount) * 10 + aFaces - bFaces;
       })],
      ['Threat', 'Threat', 'select-one', twentyToSixteen],
      ['Crit', 'Crit Multiplier', 'select-one', twoToFive],
      ['Range', 'Range Increment', 'select-one', zeroToOneFifty],
      ['Properties', 'Properties', 'text', [20]]
    );
  }
  return result;
};

/* Returns the elements in a basic SRD character editor. */
SRD35.initialEditorElements = function() {
  let abilityChoices = [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18
  ];
  let editorElements = [
    ['name', 'Name', 'text', [20]],
    ['imageUrl', 'Image URL', 'text', [20]],
    ['strength', 'Strength', 'select-one', abilityChoices],
    ['dexterity', 'Dexterity', 'select-one', abilityChoices],
    ['constitution', 'Constitution', 'select-one', abilityChoices],
    ['intelligence', 'Intelligence', 'select-one', abilityChoices],
    ['wisdom', 'Wisdom', 'select-one', abilityChoices],
    ['charisma', 'Charisma', 'select-one', abilityChoices],
    ['gender', 'Gender', 'text', [10]],
    ['race', 'Race', 'select-one', 'races'],
    ['levels', 'Class Levels', 'bag', 'levels'],
    ['prestige', 'Prestige Levels', 'bag', 'prestiges'],
    ['npc', 'NPC Levels', 'bag', 'nPCs'],
    ['alignment', 'Alignment', 'select-one', 'alignments'],
    ['deity', 'Deity', 'select-one', 'deitys'],
    ['origin', 'Origin', 'text', [20]],
    ['player', 'Player', 'text', [20]],
    ['experience', 'Experience', 'text', [8, '(\\+?\\d+)?']],
    ['feats', 'Feats', 'setbag', 'feats'],
    ['selectableFeatures', 'Selectable Features', 'setbag', 'selectableFeatures'],
    ['skills', 'Skills', 'bag', 'skills'],
    ['languages', 'Languages', 'set', 'languages'],
    ['hitPoints', 'Hit Points', 'text', [4, '(\\+?\\d+)?']],
    ['armor', 'Armor', 'select-one', 'armors'],
    ['shield', 'Shield', 'select-one', 'shields'],
    ['weapons', 'Weapons', 'setbag', 'weapons'],
    ['spells', 'Spells', 'fset', 'spells'],
    ['potions', 'Potions/Oils', 'fsetbag', 'potions'],
    ['scrolls', 'Scrolls', 'fsetbag', 'scrolls'],
    ['animalCompanion', 'Animal Companion', 'set', 'animalCompanions'],
    ['animalCompanionName', 'Name', 'text', [20]],
    ['familiar', 'Familiar', 'set', 'familiars'],
    ['familiarCelestial', 'Improved', 'checkbox', ['Celestial']],
    ['familiarFiendish', '', 'checkbox', ['Fiendish']],
    ['familiarName', 'Name', 'text', [20]],
    ['notes', 'Notes', 'textarea', [40,10]],
    ['hiddenNotes', 'Hidden Notes', 'textarea', [40,10]]
  ];
  return editorElements;
};

/* Returns a random name for a character of race #race#. */
SRD35.randomName = function(race) {

  /* Return a random character from #string#. */
  function randomChar(string) {
    return string.charAt(QuilvynUtils.random(0, string.length - 1));
  }

  if(race == null)
    race = 'Human';
  else if(race == 'Half-Elf')
    race = QuilvynUtils.random(0, 99) < 50 ? 'Elf' : 'Human';
  else if(race.match(/Dwarf/))
    race = 'Dwarf';
  else if(race.match(/Elf/))
    race = 'Elf';
  else if(race.match(/Gnome/))
    race = 'Gnome';
  else if(race.match(/Halfling/))
    race = 'Halfling';
  else if(race.match(/Orc/))
    race = 'Orc';
  else
    race = 'Human';

  let clusters = {
    B:'lr', C:'hlr', D:'r', F:'lr', G:'lnr', K:'lnr', P:'lr', S:'chklt', T:'hr',
    W:'h',
    c:'hkt', l:'cfkmnptv', m: 'p', n:'cgkt', r: 'fv', s: 'kpt', t: 'h'
  };
  let consonants =
    {'Dwarf': 'dgkmnprst', 'Elf': 'fhlmnpqswy', 'Gnome': 'bdghjlmnprstw',
     'Halfling': 'bdfghlmnprst', 'Human': 'bcdfghjklmnprstvwz',
     'Orc': 'dgjkprtvxz'}[race];
  let endConsonant = '';
  let leading = 'ghjqvwy';
  let vowels =
    {'Dwarf': 'aeiou', 'Elf': 'aeioy', 'Gnome': 'aeiou',
     'Halfling': 'aeiou', 'Human': 'aeiou', 'Orc': 'aou'}[race];
  let diphthongs = {a:'wy', e:'aei', o: 'aiouy', u: 'ae'};
  let result = '';
  let words = QuilvynUtils.random(0, 99);
  words = words < 65 ? 1 : words < 90 ? 2 : words < 99 ? 3 : 4;

  for(let i = 0; i < words; i++) {
    let syllables = QuilvynUtils.random(0, 99);
    syllables = syllables < 10 ? 1 :
                syllables < 50 ? 2 :
                syllables < 75 ? 3 :
                syllables < 90 ? 4 :
                syllables < 95 ? 5 :
                syllables < 99 ? 6 : 7;
    for(let j = 0; j < syllables; j++) {
      if(QuilvynUtils.random(0, 99) <= 80) {
        endConsonant = randomChar(consonants).toUpperCase();
        if(clusters[endConsonant] != null && QuilvynUtils.random(0, 99) < 15)
          endConsonant += randomChar(clusters[endConsonant]);
        result += endConsonant;
        if(endConsonant == 'Q')
          result += 'u';
      }
      else if(endConsonant.length == 1 && QuilvynUtils.random(0, 99) < 10) {
        result += endConsonant;
        endConsonant += endConsonant;
      }
      let vowel = randomChar(vowels);
      if(endConsonant.length > 0 && diphthongs[vowel] != null &&
         QuilvynUtils.random(0, 99) < 15)
        vowel += randomChar(diphthongs[vowel]);
      result += vowel;
      endConsonant = '';
      if(QuilvynUtils.random(0, 99) <= 60) {
        while(leading.indexOf((endConsonant = randomChar(consonants))) >= 0)
          ; /* empty */
        if(clusters[endConsonant] != null && QuilvynUtils.random(0, 99) < 15)
          endConsonant += randomChar(clusters[endConsonant]);
        result += endConsonant;
      }
    }
    if(i < words - 1)
      result += ' ';
  }
  return result.split(' ').map(x => x.charAt(0).toUpperCase() + x.substring(1).toLowerCase()).join(' ');

};

/* Sets #attributes#'s #attribute# attribute to a random value. */
SRD35.randomizeOneAttribute = function(attributes, attribute) {

  /*
   * Randomly selects #howMany# elements of the array #choices#, prepends
   * #prefix# to each, and sets those attributes in #attributes# to #value#.
   */
  function pickAttrs(attributes, prefix, choices, howMany, value) {
    let remaining = [].concat(choices);
    for(let i = 0; i < howMany && remaining.length > 0; i++) {
      let which = QuilvynUtils.random(0, remaining.length - 1);
      attributes[prefix + remaining[which]] = value;
      remaining = remaining.slice(0, which).concat(remaining.slice(which + 1));
    }
  }

  let attr;
  let attrs;
  let choices;
  let howMany;
  let i;
  let matchInfo;

  if(attribute == 'armor') {
    attrs = this.applyRules(attributes);
    let characterProfLevel =
      attrs.highestArmorProficiency == 'Heavy' ? 3 :
      attrs.highestArmorProficiency == 'Medium' ? 2 :
      attrs.highestArmorProficiency == 'Light' ? 1 : 0;
    choices = [];
    let armors = this.getChoices('armors');
    for(attr in armors) {
      let weight = QuilvynUtils.getAttrValue(armors[attr], 'Weight') + '';
      weight =
        !weight || weight.match(/none/i) ? 0 :
        weight.match(/light/i) ? 1 :
        weight.match(/medium/i) ? 2 : 3;
      if(weight <= characterProfLevel || attrs['armorProficiency.' + attr])
        choices.push(attr);
    }
    if(choices.length > 0)
      attributes.armor = choices[QuilvynUtils.random(0, choices.length - 1)];
  } else if(attribute == 'companion') {
    attrs = this.applyRules(attributes);
    let companionAttrs = {
      'features.Animal Companion':'animalCompanion',
      'features.Astirax Companion':'animalCompanion', // LastAge
      'features.Divine Mount':'animalCompanion', // Pathfinder
      'features.Familiar':'familiar', // Pathfinder
      'features.Fiendish Servant':'animalCompanion',
      'features.Special Mount':'animalCompanion',
      'features.Summon Familiar':'familiar'
    };
    for(attr in companionAttrs) {
      if(!(attr in attrs) ||
         QuilvynUtils.sumMatching(attrs, new RegExp('^' + companionAttrs[attr] + '\\.')) > 0)
        continue;
      choices =
        attr == 'features.Divine Mount' ?
          ['features.Small' in attrs ? 'Pony' : 'Horse'] :
        attr == 'features.Fiendish Servant' ?
          ['Bat', 'Cat', 'Dire Rat', 'Raven', 'Toad',
           'features.Small' in attrs ? 'Pony' : 'Heavy Horse'] :
        attr == 'features.Special Mount' ?
          ['features.Small' in attrs ? 'Pony' : 'Heavy Horse'] :
        attr == 'features.Summon Familiar' || attr == 'features.Familiar' ?
          QuilvynUtils.getKeys(this.getChoices('familiars')) :
        QuilvynUtils.getKeys(this.getChoices('animalCompanions'));
      while(true) {
        pickAttrs(attributes, companionAttrs[attr] + '.', choices, 1, 1);
        attrs = this.applyRules(attributes);
        if(attrs['validationNotes.animalCompanion'] == null &&
           attrs['validationNotes.familiar'] == null)
          break;
        for(let a in attributes) {
          if(a.startsWith(companionAttrs[attr] + '.'))
            delete attributes[a];
        }
      }
      attributes[companionAttrs[attr] + 'Name'] = SRD35.randomName(null);
    }
  } else if(attribute == 'deity') {
    /* Pick a deity that's no more than one alignment position removed. */
    let aliInfo = attributes.alignment.match(/^([CLN])\S+\s([GEN])/);
    let aliPat;
    if(aliInfo == null) /* Neutral character */
      aliPat = 'N[EG]?|[CL]N';
    else if(aliInfo[1] == 'N') /* NG or NE */
      aliPat = 'N|[CLN]' + aliInfo[2];
    else if(aliInfo[2] == 'N') /* CN or LN */
      aliPat = 'N|' + aliInfo[1] + '[GNE]';
    else /* [LC]G or [LC]E */
      aliPat = aliInfo[1] + '[N' + aliInfo[2] + ']|N' + aliInfo[2];
    choices = [];
    let deitys = this.getChoices('deitys');
    for(attr in deitys) {
      let deityAlignment =
        QuilvynUtils.getAttrValue(deitys[attr], 'Alignment');
      if(!deityAlignment ||
         deityAlignment.replace(/(\w)\w+\s(\w)\w+/, '$1$2').match(aliPat))
        choices.push(attr);
    }
    if(choices.length > 0)
      attributes.deity = choices[QuilvynUtils.random(0, choices.length - 1)];
  } else if(attribute == 'feats' || attribute == 'selectableFeatures') {
    let debug = [];
    attribute = attribute == 'feats' ? 'feat' : 'selectableFeature';
    let countPrefix = attribute + 'Count.';
    let prefix = attribute + 's';
    let toAllocateByType = {};
    attrs = this.applyRules(attributes);
    for(attr in attrs) {
      if(attr.startsWith(countPrefix)) {
        toAllocateByType[attr.replace(countPrefix, '')] = attrs[attr];
      }
    }
    let availableChoices = {};
    let allChoices = this.getChoices(prefix);
    for(attr in allChoices) {
      let types = QuilvynUtils.getAttrValueArray(allChoices[attr], 'Type');
      if(types.indexOf('General') < 0)
        types.push('General');
      if(types.includes('Item Creation') || types.includes('Metamagic'))
        types.push('Wizard');
      if(attrs[prefix + '.' + attr] != null) {
        for(i = 0; i < types.length; i++) {
          let t = types[i];
          if(toAllocateByType[t] != null && toAllocateByType[t] > 0) {
            debug.push(prefix + '.' + attr + ' reduces ' + t + ' feats from ' + toAllocateByType[t]);
            toAllocateByType[t]--;
            break;
          }
        }
      } else if(attrs['features.' + attr] == null) {
        availableChoices[attr] = types;
      }
    }
    for(attr in toAllocateByType) {
      let availableChoicesInType = {};
      for(let a in availableChoices) {
        if(attr == 'General' || availableChoices[a].includes(attr))
          availableChoicesInType[a] = '';
      }
      howMany = toAllocateByType[attr];
      debug[debug.length] = 'Choose ' + howMany + ' ' + attr + ' ' + prefix;
      while(howMany > 0 &&
            (choices=QuilvynUtils.getKeys(availableChoicesInType)).length > 0) {
        debug[debug.length] =
          'Pick ' + howMany + ' from ' +
          QuilvynUtils.getKeys(availableChoicesInType).length;
        let pick;
        let picks = {};
        pickAttrs(picks, '', choices, howMany, 1);
        debug[debug.length] =
          'From ' + QuilvynUtils.getKeys(picks).join(", ") + ' reject';
        for(pick in picks) {
          attributes[prefix + '.' + pick] = 1;
          delete availableChoicesInType[pick];
        }
        let validate = this.applyRules(attributes);
        for(pick in picks) {
          let name = pick.charAt(0).toLowerCase() +
                     pick.substring(1).replaceAll(' ', '').
                     replace(/\(/g, '\\(').replace(/\)/g, '\\)');
          if(QuilvynUtils.sumMatching
               (validate,
                new RegExp('^(sanity|validation)Notes.' + name + '.*\\D$')) != 0) {
            delete attributes[prefix + '.' + pick];
            debug[debug.length - 1] += ' ' + name;
          } else {
            howMany--;
            delete availableChoices[pick];
          }
        }
      }
      debug[debug.length] = 'xxxxxxx';
    }
    if(window.DEBUG) {
      let notes = attributes.notes;
      attributes.notes =
        (notes != null ? attributes.notes + '\n' : '') + debug.join('\n');
    }
  } else if(attribute == 'gender') {
    attributes.gender = QuilvynUtils.random(0, 99) < 50 ? 'Female' : 'Male';
  } else if(attribute == 'hitPoints') {
    let allClasses = Object.assign({}, this.getChoices('levels'), this.getChoices('prestiges'), this.getChoices('nPCs'));
    attrs = this.applyRules(attributes);
    attributes.hitPoints = 0;
    for(let c in allClasses) {
      if((attr = attrs['levels.' + c]) == null)
        continue;
      matchInfo = QuilvynUtils.getAttrValue(allClasses[c], 'HitDie').match(/^((\d+)?d)?(\d+)$/);
      let number = matchInfo == null || matchInfo[2] == null ||
                   matchInfo[2] == '' ? 1 : matchInfo[2];
      let sides = matchInfo == null ? 6 : matchInfo[3];
      attributes.hitPoints += number * sides;
      while(--attr > 0)
        attributes.hitPoints += QuilvynUtils.random(number, number * sides);
    }
  } else if(attribute == 'languages') {
    attrs = this.applyRules(attributes);
    choices = [];
    howMany = attrs.languageCount;
    for(attr in this.getChoices('languages')) {
      if(attrs['languages.' + attr] == null) {
        choices[choices.length] = attr;
      } else {
        howMany--;
      }
    }
    if(howMany > 0)
      pickAttrs(attributes, 'languages.', choices, howMany, 1);
  } else if(attribute == 'levels') {
    let assignedLevels =
      QuilvynUtils.sumMatching(attributes, /^levels\./) +
      QuilvynUtils.sumMatching(attributes, /^npc\./) +
      QuilvynUtils.sumMatching(attributes, /^prestige\./);
    if(!attributes.level) {
      if(assignedLevels > 0)
        attributes.level = assignedLevels;
      else if(attributes.experience)
        attributes.level =
          Math.floor((1 + Math.sqrt(1 + attributes.experience/125)) / 2);
      else
        // Random 1..8 with each value half as likely as the previous one.
        attributes.level =
          9 - Math.floor(Math.log(QuilvynUtils.random(2, 511)) / Math.log(2));
    }
    let max = attributes.level * (attributes.level + 1) * 1000 / 2 - 1;
    let min = attributes.level * (attributes.level - 1) * 1000 / 2;
    let which;
    if(!attributes.experience || attributes.experience < min)
      attributes.experience = QuilvynUtils.random(min, max);
    choices = QuilvynUtils.getKeys(this.getChoices('levels'));
    if(assignedLevels == 0) {
      let classesToChoose =
        attributes.level == 1 || QuilvynUtils.random(1,10) < 9 ? 1 : 2;
      while(classesToChoose > 0) {
        which = 'levels.' + choices[QuilvynUtils.random(0, choices.length - 1)];
        attributes[which] = 1;
        assignedLevels++;
        classesToChoose--;
      }
    }
    while(assignedLevels < attributes.level) {
      which = 'levels.' + choices[QuilvynUtils.random(0,choices.length - 1 )];
      while(!attributes[which]) {
        which = 'levels.' + choices[QuilvynUtils.random(0, choices.length - 1)];
      }
      attributes[which]++;
      assignedLevels++;
    }
    delete attributes.level;
  } else if(attribute == 'name') {
    attributes.name = SRD35.randomName(attributes.race);
  } else if(attribute == 'shield') {
    attrs = this.applyRules(attributes);
    let characterProfLevel =
      attrs['armorProficiency.Tower Shield'] ? 4 :
      // The rules define no proficiency distinction between light, medium
      // (hypothetical) and heavy shields
      attrs['armorProficiency.Shield'] ? 3 : 0;
    choices = [];
    let shields = this.getChoices('shields');
    for(attr in shields) {
      let weight = QuilvynUtils.getAttrValue(shields[attr], 'Weight') + '';
      weight =
        !weight || weight.match(/none/i) ? 0 :
        weight.match(/light/i) ? 1 :
        weight.match(/medium/i) ? 2 :
        weight.match(/heavy/i) ? 3 : 4;
      if(weight <= characterProfLevel || attrs['shieldProficiency.' + attr])
        choices.push(attr);
    }
    if(choices.length > 0)
      attributes.shield = choices[QuilvynUtils.random(0, choices.length - 1)];
  } else if(attribute == 'skills') {
    attrs = this.applyRules(attributes);
    let maxPoints = attrs.maxAllowedSkillAllocation;
    howMany =
      attrs.skillPoints - QuilvynUtils.sumMatching(attributes, '^skills\\.');
    choices = QuilvynUtils.getKeys(this.getChoices('skills'));
    while(howMany > 0 && choices.length > 0) {
      let pickClassSkill = QuilvynUtils.random(0, 99) >= 15;
      i = QuilvynUtils.random(0, choices.length - 1);
      let skill = choices[i];
      if((attrs['classSkills.' + skill] != null) != pickClassSkill)
        continue;
      attr = 'skills.' + skill;
      let current = attributes[attr];
      if(current == null) {
        current = attributes[attr] = 0;
      } else if(current >= maxPoints) {
        choices = choices.slice(0, i).concat(choices.slice(i + 1));
        continue;
      }
      let toAssign =
        QuilvynUtils.random(0, 99) >= 66 ? maxPoints :
        QuilvynUtils.random(0, 99) >= 50 ? Math.floor(maxPoints / 2) : 2;
      if(toAssign > howMany)
        toAssign = howMany;
      if(toAssign == 0)
        toAssign = 1;
      if(current + toAssign > maxPoints)
        toAssign = maxPoints - current;
      attributes[attr] += toAssign;
      howMany -= toAssign;
      // Select only one of a set of subskills (Craft, Perform, etc.)
      if((i = skill.indexOf(' (')) >= 0) {
        skill = skill.substring(0, i);
        for(i = choices.length - 1; i >= 0; i--)
          if(choices[i].startsWith(skill))
            choices = choices.slice(0, i).concat(choices.slice(i + 1));
      }
    }
  } else if(attribute == 'spells') {
    let availableSpellsByLevel = {};
    let groupAndLevel;
    let prohibitPat = ' (xxxx';
    let schools = this.getChoices('schools');
    attrs = this.applyRules(attributes);
    for(attr in schools) {
      if(attrs['features.School Opposition (' + attr + ')'])
         prohibitPat += '|' + attr.substring(0, 4);
    }
    prohibitPat += ')\\)';
    for(attr in this.getChoices('spells')) {
      if(attrs['spells.' + attr] != null || attr.match(prohibitPat))
        continue;
      groupAndLevel = attr.match(/\((.*)\s+\S+\)/)[1];
      if(availableSpellsByLevel[groupAndLevel] == null)
        availableSpellsByLevel[groupAndLevel] = [];
      availableSpellsByLevel[groupAndLevel].push(attr);
    }
    for(attr in attrs) {
      if((matchInfo = attr.match(/^spellSlots\.(.*)/)) == null)
        continue;
      howMany = attrs[attr];
      groupAndLevel = matchInfo[1];
      choices = [];
      if(groupAndLevel.startsWith('Domain')) {
        for(let x in attrs) {
          if((matchInfo = x.match(/features.(.*)\sDomain$/)) != null) {
            groupAndLevel = groupAndLevel.replace(/^\D+/, matchInfo[1]);
            if(groupAndLevel in availableSpellsByLevel)
              choices = choices.concat(availableSpellsByLevel[groupAndLevel]);
            howMany -=
              QuilvynUtils.sumMatching(attributes, '^spells.*' + groupAndLevel);
          }
        }
      } else {
        if(groupAndLevel in availableSpellsByLevel)
          choices = availableSpellsByLevel[groupAndLevel];
        howMany -=
          QuilvynUtils.sumMatching(attributes, '^spells.*' + groupAndLevel);
      }
      pickAttrs(attributes, 'spells.', choices, howMany, 1);
    }
  } else if(attribute == 'weapons') {
    attrs = this.applyRules(attributes);
    let characterProfLevel =
      attrs['weaponProficiency.Martial Weapons'] ? 2 :
      attrs['weaponProficiency.Simple Weapons'] ? 1 : 0;
    choices = [];
    let weapons = this.getChoices('weapons');
    for(attr in weapons) {
      let level = QuilvynUtils.getAttrValue(weapons[attr], 'Level');
      level =
        !level || level.match(/unarmed/i) ? 0 :
        level.match(/simple/i) ? 1 :
        level.match(/martial/i) ? 2 : 3;
      if(level <= characterProfLevel || attrs['weaponProficiency.' + attr])
        choices.push(attr);
    }
    pickAttrs(attributes, 'weapons.', choices,
              3 - QuilvynUtils.sumMatching(attributes, /^weapons\./), 1);
  } else if(attribute == 'abilities' ||
            attribute.charAt(0).toUpperCase() + attribute.substring(1) in SRD35.ABILITIES) {
    for(attr in SRD35.ABILITIES) {
      attr = attr.toLowerCase();
      if(attr != attribute && attribute != 'abilities')
        continue;
      let rolls = [];
      for(i = 0; i < 4; i++)
        rolls.push(QuilvynUtils.random(1, 6));
      rolls.sort();
      attributes[attr] = rolls[1] + rolls[2] + rolls[3];
    }
  } else if(this.getChoices(attribute + 's') != null) {
    attributes[attribute] =
      QuilvynUtils.randomKey(this.getChoices(attribute + 's'));
  }

};

/* Fixes as many validation errors in #attributes# as possible. */
SRD35.makeValid = function(attributes) {

  let attributesChanged = {};
  let debug = [];
  let notes = this.getChoices('notes');

  // If 8 passes don't get rid of all repairable problems, give up
  for(let pass = 0; pass < 8; pass++) {

    let applied = this.applyRules(attributes);
    let fixedThisPass = 0;

    // Try to fix each sanity and validation note w/a non-zero value
    for(let attr in applied) {

      if(!attr.match(/^(sanity|validation)Notes/) || !applied[attr] ||
         notes[attr] == null)
        continue;

      let currentValue = null;
      let groupChoices = null;
      let index = null;
      let matchInfo = null;
      let problemGroup = null;
      let targetAttr = null;
      let targetChoices = null;
      let targetValue = null;

      if(attr == 'validationNotes.abilityModifierSum') {

        for(targetAttr in SRD35.ABILITIES) {
          targetAttr = targetAttr.toLowerCase();
          if(applied[targetAttr + 'Modifier'] <= 0) {
            targetValue = attributes[targetAttr] + 2;
            debug[debug.length] =
              attr + " '" + targetAttr + "': '" + attributes[targetAttr] +
              "' => '" + targetValue + "'";
            attributes[targetAttr] = targetValue;
            // Don't do this: attributesChanged[targetAttr] = targetValue;
            fixedThisPass++;
          }
        }

      } else if((matchInfo = attr.match(/\.(\w+)Allocation$/)) != null) {

        let allocated = applied[attr + '.2'];
        let available = applied[attr + '.1'];
        problemGroup = matchInfo[1] + 's';
        groupChoices = this.getChoices(problemGroup);
        if(groupChoices == null || allocated == null || available == null) {
          console.log('Error fixing allocation from ' + attr);
          continue;
        }

        if(allocated > available) {
          let excess = allocated - available;
          targetChoices = [];
          for(let a in attributes) {
            if(a.match('^' + problemGroup + '\\.') &&
               !(a in attributesChanged) && attributes[a] > 0) {
              targetChoices.push(a);
            }
          }
          while(targetChoices.length > 0 && excess > 0) {
            index = QuilvynUtils.random(0, targetChoices.length - 1);
            targetAttr = targetChoices[index];
            targetChoices.splice(index, 1);
            currentValue = attributes[targetAttr];
            targetValue = Math.max(currentValue - excess, 0);
            debug[debug.length] =
              attr + " '" + targetAttr + "': '" + attributes[targetAttr] +
              "' => '" + targetValue + "'";
            if(targetValue == 0) {
              delete attributes[targetAttr];
            } else {
              attributes[targetAttr] = targetValue;
            }
            excess -= currentValue - targetValue;
            // Don't do this: attributesChanged[targetAttr] = targetValue;
            fixedThisPass++;
          }
        } else {
          this.randomizeOneAttribute(attributes, problemGroup);
          debug[debug.length] = attr + ' Allocate additional ' + problemGroup;
          fixedThisPass++;
        }

      } else if(notes[attr].match(/^(Implies|Requires)\s/)) {

        let requirements =
          notes[attr].replace(/^(Implies|Requires)\s/, '').split(/\s*\/\s*/);

        for(let i = 0; i < requirements.length; i++) {

          // If multiple alternatives, choose a random one to fix
          let alternatives = requirements[i].split(/\s*\|\|\s*/);
          matchInfo = null;
          while(matchInfo == null && alternatives.length > 0) {
            index = QuilvynUtils.random(0, alternatives.length - 1);
            matchInfo =
              alternatives[index].match(/^([^<>!=]+)(([<>!=~]+)(.*))?/);
            alternatives.splice(index, 1);
          }
          if(matchInfo == null)
            continue; // No workable alternatives

          targetAttr =
            matchInfo[1].replace(/\s*$/, '').replace('features', 'feats');
          let targetOp = matchInfo[3] == null ? '>=' : matchInfo[3];
          targetValue = matchInfo[4] == null ? 1 :
                        matchInfo[4].trim().replace(/^\s*["']|['"]$/g, '');
          if(targetAttr.match(/^(Max|Sum)\s/)) {
            let pat =
              new RegExp(targetAttr.substring(3).replace(/^\s+["']|['"]$/g,''));
            problemGroup = targetAttr.substring(3).replace(/^\W*|\W.*$/g, '');
            targetChoices = [];
            for(let a in this.getChoices(problemGroup)) {
              if((problemGroup + '.' + a).match(pat))
                targetChoices.push(problemGroup + '.' + a);
            }
            if(targetChoices.length == 0)
              continue; // No matching items
            index = QuilvynUtils.random(0, targetChoices.length - 1);
            targetAttr = targetChoices[index];
            if(problemGroup != 'skills')
              targetValue = 1;
          }
          if(applied[targetValue] != null)
            targetValue = applied[targetValue];
          if(targetOp == '>') {
            targetOp = '>=';
            targetValue = +targetValue + 1;
          } else if(targetOp == '<') {
            targetOp = '<=';
            targetValue = +targetValue - 1;
          }

          // Allow features to come from, e.g. class as well as feats
          currentValue = applied[targetAttr.replace('feats.', 'features.')];
          if(currentValue != null) {
            if(targetOp == '==' ? currentValue == targetValue :
               targetOp == '!=' ? currentValue != targetValue :
               targetOp == '>=' ? Number(currentValue) >= Number(targetValue) :
               targetOp == '<=' ? Number(currentValue) <= Number(targetValue) :
               targetOp == '=~' ? currentValue.match(targetValue) :
               targetOp == '!~' ? !currentValue.match(targetValue) :
               false)
              continue; // No fix needed
          }

          // If this attr has a set of possible values (e.g., race), choose a
          // random one that satisfies targetOp
          if((groupChoices = this.getChoices(targetAttr + 's')) != null) {
            targetChoices = [];
            for(let value in groupChoices) {
              if((targetOp == '==' && value == targetValue) ||
                 (targetOp == '!=' && value != targetValue) ||
                 (targetOp == '=~' && value.match(new RegExp(targetValue))) ||
                 (targetOp == '!~' && !value.match(new RegExp(targetValue)))) {
                targetChoices.push(value);
              }
            }
            if(targetChoices.length == 0)
              continue; // No fix possible
            targetOp = '==';
            index = QuilvynUtils.random(0, targetChoices.length - 1);
            targetValue = targetChoices[index];
          }

          if(!(targetAttr in attributesChanged) &&
             (targetAttr in attributes || targetAttr.indexOf('.') > 0)) {
            debug.push(
              attr + " '" + targetAttr + "': '" + attributes[targetAttr] +
              "' => '" + targetValue + "'"
            );
            if(targetValue == 0) {
              delete attributes[targetAttr];
            } else {
              attributes[targetAttr] = targetValue;
            }
            attributesChanged[targetAttr] = targetValue;
            fixedThisPass++;
          }

        }

      }

    }

    debug[debug.length] = '-----';
    if(fixedThisPass == 0)
      break;

  }

  if(window.DEBUG) {
    notes = attributes.notes;
    attributes.notes =
      (notes != null ? attributes.notes + '\n' : '') + debug.join('\n');
  }

};

/* Returns an array of plugins upon which this one depends. */
SRD35.getPlugins = function() {
  return [];
};

/* Returns HTML body content for user notes associated with this rule set. */
SRD35.ruleNotes = function() {
  return '' +
    '<h2>Quilvyn SRD v3.5 Rule Set Notes</h2>\n' +
    '<p>\n' +
    'Quilvyn SRD v3.5 Rule Set Version ' + SRD35.VERSION + '\n' +
    '</p>\n' +
    '<h3>Usage Notes</h3>\n' +
    '<ul>\n' +
    '  <li>\n' +
    '    Although they have a range increment, the weapons Club, Dagger,' +
    '    Light Hammer, Sai, Shortspear, Spear, and Trident are all' +
    '    considered melee weapons.  Substitute the ranged attack attribute' +
    '    for the melee attack attribute given on the character sheet when' +
    '    any of these is thrown.\n' +
    '  </li><li>\n' +
    '    The armor class of characters with the Dodge feat includes a +1' +
    '    dodge bonus that applies only to one foe at a time.\n' +
    '  </li><li>\n' +
    '    For purposes of computing strength damage bonuses, Quilvyn assumes' +
    '    that characters with a buckler wield their weapons one-handed and' +
    '    that characters with no buckler or shield wield with both hands.\n' +
    '  </li><li>\n' +
    '    Quilvyn assumes that composite bows have a +0 strength bonus. You' +
    '    can define homebrew composite bows with higher strength bonuses by' +
    '    following the naming convention used in the rulebook, e.g.,' +
    '    Composite Shortbow (+3 Str bonus).\n' +
    '  </li><li>\n' +
    '    Quilvyn uses the minimum required caster level for computing\n' +
    '    potion and scroll effects.\n' +
    '  </li><li>\n' +
    '    Quilvyn gives Commoners Simple Weapon Proficiency to account for' +
    "    the class's proficiency in a single simple weapon.\n" +
    '  </li><li>\n' +
    '    Quilvyn includes four additional animals in the list of animal' +
    '    companions for use as blackguard fiendish servants: bat, cat,' +
    '    raven, and toad.\n' +
    '  </li><li>\n' +
    '    You can show that a barbarian character has spent 2 skill points' +
    '    to become literate by including a line similar to this in notes:\n' +
    '    * Literacy: -2 Skill Points\n' +
    '  </li><li>\n' +
    '    Quilvyn assumes that characters are proficient in unarmed' +
    '    attacks&mdash;Unarmed Strike, Gauntlet, etc.\n' +
    '  </li><li>\n' +
    '    Quilvyn assumes that Archmage characters choose to select a High' +
    '    Arcana feature at each level, sacrificing a spell slot of the' +
    '    minimum required level each time\n' +
    '  </li><li>\n' +
    '    Quilvyn assumes that high ranks in Knowledge (History) affects the' +
    "    Loremaster's Lore feature identically to how it affects Bardic" +
    '    Knowledge\n' +
    '  </li><li>\n' +
    "    Quilvyn considers bolas to be a thrown weapon, although it doesn't" +
    '    appear in the list of thrown weapons in the SRD.\n' +
    '  </li>\n' +
    '</ul>\n' +
    '\n' +
    '<h3>Limitations</h3>\n' +
    '<ul>\n' + '  <li>\n' +
    '    Racial favored class is not reported.\n' +
    '  </li><li>\n' +
    "    Quilvyn doesn't support double weapons where the two attacks have" +
    '    different critical multipliers. In the predefined weapons this' +
    '    affects only the Gnome Hooked Hammer, where Quilvyn displays a' +
    '    critical multiplier of x4 instead of x3/x4.\n' +
    '  </li><li>\n' +
    '    Quilvyn does not track companion feats, skills, and tricks.\n' +
    '  </li><li>\n' +
    '    Quilvyn does not include caster level bonuses with spells where the' +
    '    descriptors can vary&mdash;for example, because <i>Align Weapon</i>' +
    '    can be any one of [Chaotic], [Evil], [Good], or [Lawful] when cast,' +
    '    the character sheet for a cleric with the Chaos domain does not' +
    '    incorporate a caster level bonus in the duration of this spell.\n' +
    '  </li>\n' +
    '</ul>\n' +
    '\n' +
    '<h3>Known Bugs</h3>\n' +
    '<ul>\n' +
    '  <li>\n' +
    '    When an character ability score is modified, Quilvyn recalculates\n' +
    '    attributes based on that ability from scratch.  For example,\n' +
    '    bumping intelligence when a character reaches fourth level causes\n' +
    '    Quilvyn to recompute the number of skill points awarded at first\n' +
    '    through third levels.\n' +
    '  </li><li>\n' +
    '    Quilvyn gives multiclass characters quadruple skill points for the\n' +
    '    first level of each class, instead of just the first class.\n' +
    '  </li><li>\n' +
    '    When a prestige class gives a bonus to base class spells per day, ' +
    '    Quilvyn applies this bonus to all qualifying base classes, rather ' +
    '    than to a single class. For example, for a ' +
    '    Bard/Wizard/Loremaster, Quilvyn will add the Loremaster bonus ' +
    '    to both the bard and wizard spells per day.\n' +
    '  </li><li>\n' +
    '    Quilvyn allows the benefits of multiple goodies that affect the ' +
    '    same armor class modifier to stack. For example, if the notes for ' +
    '    a character contains the lines<br/>' +
    '    * +1 Ring Of Protection<br/>' +
    '    * +2 Ring Of Protection<br/>' +
    '    then Quilvyn will give the character a +3 deflection bonus to ' +
    '    armor class. The easiest work-around for this is to remove the ' +
    '    asterisk before items that have a lesser bonus (the +1 ring in ' +
    "    this example), so that Quilvyn doesn't include the item in its " +
    '    armor class calculations.\n' +
    '  </li>\n' +
    '</ul>\n' +
    '<h3>Copyrights and Licensing</h3>\n' +
    '<p>\n' +
    'System Reference Document material is Open Game Content released by ' +
    'Wizards of the Coast under the Open Game License. System Reference ' +
    'Document Copyright 2000-2003, Wizards of the Coast, Inc.; Authors ' +
    'Jonathan Tweet, Monte Cook, Skip Williams, Rich Baker, Andy Collins, ' +
    'David Noonan, Rich Redman, Bruce R. Cordell, John D. Rateliff, Thomas ' +
    'Reid, James Wyatt, based on original material by E. Gary Gygax and Dave ' +
    'Arneson.\n' +
    '</p><p>\n' +
    'Open Game License v 1.0a Copyright 2000, Wizards of the Coast, LLC. You ' +
    'should have received a copy of the Open Game License with this program; ' +
    'if not, you can obtain one from ' +
    'https://media.wizards.com/2016/downloads/SRD-OGL_V1.1.pdf. ' +
    '<a href="plugins/ogl-srd35.txt">Click here</a> to see the license.<br/>\n'+
    '</p><p>\n' +
    'Quilvyn is not approved or endorsed by Wizards of the Coast. Portions ' +
    'of the materials used are property of Wizards of the Coast. ©Wizards of ' +
    'the Coast LLC.\n' +
    '</p>\n';
};
