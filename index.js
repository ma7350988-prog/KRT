const {
  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, Events,
  EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder, ButtonBuilder, ButtonStyle,
  ModalBuilder, TextInputBuilder, TextInputStyle,
  PermissionFlagsBits, AttachmentBuilder
} = require("discord.js");

const config = require("./config.json");
const db = require("./database");
const canvas = require("./canvas");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const commands = [
  new SlashCommandBuilder()
    .setName("help")
    .setDescription("شرح أنظمة RICK SYSTEM"),

  new SlashCommandBuilder()
    .setName("الهويات")
    .setDescription("إرسال لوحة الهويات"),

  new SlashCommandBuilder()
    .setName("رسايل-الأنظمة")
    .setDescription("إرسال لوحة نظام")
    .addStringOption(o =>
      o.setName("النظام")
        .setDescription("اختر النظام")
        .setRequired(true)
        .addChoices(
          { name: "الهويات", value: "identity" },
          { name: "الأقيام", value: "sessions" },
          { name: "الحقيبة", value: "inventory" },
          { name: "المتجر", value: "shop" }
        )
    ),

  new SlashCommandBuilder()
    .setName("نتائج-الهويات")
    .setDescription("تحديد روم طلبات الهويات")
    .addChannelOption(o =>
      o.setName("الروم")
        .setDescription("الروم")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("لوق-الهويات")
    .setDescription("تحديد لوق الهويات")
    .addChannelOption(o =>
      o.setName("الروم")
        .setDescription("الروم")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("رتبة-الهويات")
    .setDescription("تحديد رتبة الهويات")
    .addRoleOption(o =>
      o.setName("الرتبة")
        .setDescription("الرتبة")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("مسؤول-الهويات")
    .setDescription("تحديد مسؤولي الهويات")
    .addRoleOption(o =>
      o.setName("الرتبة")
        .setDescription("الرتبة")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("مسؤول-الأقيام")
    .setDescription("تحديد مسؤولي الأقيام")
    .addRoleOption(o =>
      o.setName("الرتبة")
        .setDescription("الرتبة")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("روم-الأقيام")
    .setDescription("تحديد رومات الأقيام")
    .addChannelOption(o =>
      o.setName("الإشعارات")
        .setDescription("الإشعارات")
        .setRequired(true)
    )
    .addChannelOption(o =>
      o.setName("التنبيهات")
        .setDescription("التنبيهات")
        .setRequired(true)
    )
    .addChannelOption(o =>
      o.setName("التسجيلات")
        .setDescription("التسجيلات")
        .setRequired(true)
    )
    .addChannelOption(o =>
      o.setName("اللوق")
        .setDescription("اللوق")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("send-give")
    .setDescription("إرسال لوحة مخصصة")
    .addStringOption(o =>
      o.setName("النظام")
        .setDescription("النظام")
        .setRequired(true)
        .addChoices(
          { name: "الهويات", value: "identity" },
          { name: "الحقيبة", value: "inventory" },
          { name: "المتجر", value: "shop" },
          { name: "الأقيام", value: "sessions" }
        )
    )
    .addStringOption(o =>
      o.setName("العنوان")
        .setDescription("العنوان")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("الوصف")
        .setDescription("الوصف")
        .setRequired(true)
    )
    .addAttachmentOption(o =>
      o.setName("الصورة")
        .setDescription("الصورة")
    ),

  new SlashCommandBuilder()
    .setName("add-item")
    .setDescription("إضافة غرض")
    .addUserOption(o =>
      o.setName("العضو")
        .setDescription("العضو")
        .setRequired(true)
    )
    .addIntegerOption(o =>
      o.setName("الشخصية")
        .setDescription("الشخصية")
        .setRequired(true)
        .addChoices(
          { name: "الأولى", value: 1 },
          { name: "الثانية", value: 2 },
          { name: "الثالثة", value: 3 }
        )
    )
    .addStringOption(o =>
      o.setName("الاسم")
        .setDescription("الاسم")
        .setRequired(true)
    )
    .addStringOption(o =>
      o.setName("الايموجي")
        .setDescription("الإيموجي")
        .setRequired(true)
    )
    .addIntegerOption(o =>
      o.setName("الكمية")
        .setDescription("الكمية")
        .setRequired(true)
        .setMinValue(1)
    ),

  new SlashCommandBuilder()
    .setName("add-money")
    .setDescription("إضافة مال")
    .addUserOption(o =>
      o.setName("العضو")
        .setDescription("العضو")
        .setRequired(true)
    )
    .addIntegerOption(o =>
      o.setName("الشخصية")
        .setDescription("الشخصية")
        .setRequired(true)
        .addChoices(
          { name: "الأولى", value: 1 },
          { name: "الثانية", value: 2 },
          { name: "الثالثة", value: 3 }
        )
    )
    .addIntegerOption(o =>
      o.setName("المبلغ")
        .setDescription("المبلغ")
        .setRequired(true)
        .setMinValue(1)
    )
    .addStringOption(o =>
      o.setName("المكان")
        .setDescription("المكان")
        .setRequired(true)
        .addChoices(
          { name: "Cash", value: "cash" },
          { name: "Bank", value: "bank" }
        )
    ),

  new SlashCommandBuilder()
    .setName("تصفير-المال")
    .setDescription("تصفير مال شخصية")
    .addUserOption(o =>
      o.setName("العضو")
        .setDescription("العضو")
        .setRequired(true)
    )
    .addIntegerOption(o =>
      o.setName("الشخصية")
        .setDescription("الشخصية")
        .setRequired(true)
        .addChoices(
          { name: "الأولى", value: 1 },
          { name: "الثانية", value: 2 },
          { name: "الثالثة", value: 3 }
        )
    ),

  new SlashCommandBuilder()
    .setName("تصفير-الحقيبة")
    .setDescription("تصفير حقيبة شخصية")
    .addUserOption(o =>
      o.setName("العضو")
        .setDescription("العضو")
        .setRequired(true)
    )
    .addIntegerOption(o =>
      o.setName("الشخصية")
        .setDescription("الشخصية")
        .setRequired(true)
        .addChoices(
          { name: "الأولى", value: 1 },
          { name: "الثانية", value: 2 },
          { name: "الثالثة", value: 3 }
        )
    ),

  new SlashCommandBuilder()
    .setName("حذف-هوية")
    .setDescription("حذف شخصية")
    .addUserOption(o =>
      o.setName("العضو")
        .setDescription("العضو")
        .setRequired(true)
    )
    .addIntegerOption(o =>
      o.setName("الشخصية")
        .setDescription("الشخصية")
        .setRequired(true)
        .addChoices(
          { name: "الأولى", value: 1 },
          { name: "الثانية", value: 2 },
          { name: "الثالثة", value: 3 }
        )
    ),

  new SlashCommandBuilder()
    .setName("حذف-الهويات")
    .setDescription("حذف جميع الهويات")
    .addUserOption(o =>
      o.setName("العضو")
        .setDescription("العضو")
        .setRequired(true)
    )
].map(x => x.toJSON());

const adminCommands = [
  "الهويات",
  "رسايل-الأنظمة",
  "send-give",
  "نتائج-الهويات",
  "لوق-الهويات",
  "رتبة-الهويات",
  "مسؤول-الهويات",
  "مسؤول-الأقيام",
  "روم-الأقيام",
  "add-item",
  "add-money",
  "تصفير-المال",
  "تصفير-الحقيبة",
  "حذف-هوية",
  "حذف-الهويات"
];

const reply = (i, content, extra = {}) =>
  i.reply({
    content,
    ephemeral: true,
    ...extra
  });

function isAdmin(i) {
  if (
    i.memberPermissions?.has(
      PermissionFlagsBits.Administrator
    )
  ) {
    return true;
  }

  const role = db.getSetting("adminRole");

  return Boolean(
    role &&
    i.member?.roles?.cache?.has(role)
  );
}

function hasRole(i, key) {
  const role = db.getSetting(key);

  return Boolean(
    role &&
    i.member?.roles?.cache?.has(role)
  );
}

function staff(i, key) {
  return isAdmin(i) || hasRole(i, key);
}

function identityImage(slot) {
  return db.getSetting(`images.identity${slot}`);
}

function identityEmbed() {
  return new EmbedBuilder()
    .setTitle("Character Creation")
    .setDescription(
      "مرحباً بك في RICK SYSTEM\n\n" +
      "اختر العملية التي تريد تنفيذها من القائمة بالأسفل."
    )
    .setFooter({
      text: "RICK SYSTEM"
    });
}

function identityMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("identity_main")
      .setPlaceholder("اختر النظام")
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel("Create Character")
          .setDescription("إنشاء شخصية جديدة")
          .setValue("create"),

        new StringSelectMenuOptionBuilder()
          .setLabel("Character Login")
          .setDescription("تسجيل الدخول")
          .setValue("login"),

        new StringSelectMenuOptionBuilder()
          .setLabel("Character Logout")
          .setDescription("تسجيل الخروج")
          .setValue("logout"),

        new StringSelectMenuOptionBuilder()
          .setLabel("Show Identity")
          .setDescription("عرض الهوية الحالية")
          .setValue("show")
      )
  );
}

function slotMenu(id) {
  const user = db.getUser(id);

  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("character_slot")
      .setPlaceholder("اختر الشخصية")
      .addOptions(
        [1, 2, 3].map(slot => {
          const character =
            user.characters[String(slot)];

          return new StringSelectMenuOptionBuilder()
            .setLabel(
              character
                ? `الشخصية ${slot} - مستخدمة`
                : `الشخصية ${slot}`
            )
            .setDescription(
              character
                ? `${character.firstName} ${character.lastName}`
                : "إنشاء شخصية جديدة"
            )
            .setValue(String(slot));
        })
      )
  );
}

function characterModal(slot) {
  const modal = new ModalBuilder()
    .setCustomId(`create_character_${slot}`)
    .setTitle("Create a new Id");

  const fields = [
    ["firstName", "What's your first name *"],
    ["lastName", "What's your last name *"],
    ["birthday", "What's your birthday *"],
    ["birthPlace", "What's your birth place *"],
    ["gender", "What's your gender *"]
  ];

  for (const [id, label] of fields) {
    const input = new TextInputBuilder()
      .setCustomId(id)
      .setLabel(label)
      .setStyle(TextInputStyle.Short)
      .setRequired(true)
      .setMaxLength(100);

    if (id === "birthday") {
      input.setPlaceholder("4/3/2006");
    }

    if (id === "gender") {
      input.setPlaceholder("Male / Female");
    }

    modal.addComponents(
      new ActionRowBuilder().addComponents(input)
    );
  }

  return modal;
}

function validName(value) {
  return /^[A-Za-z\u0600-\u06FF ]{1,20}$/.test(
    value.trim()
  );
}

function validBirthday(value) {
  const match =
    value.trim().match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
    );

  if (!match) return false;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date =
    new Date(
      year,
      month - 1,
      day
    );

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function generateId() {
  const data = db.getDatabase();

  let id;

  do {
    id = String(
      Math.floor(
        10000 +
        Math.random() * 90000
      )
    );
  } while (
    Object.values(data.users).some(
      user =>
        Object.values(
          user.characters || {}
        ).some(
          character =>
            character?.id === id
        )
    )
  );

  return id;
}

async function identityApplication(
  interaction,
  character,
  slot
) {
  const channelId =
    db.getSetting("identityChannel");

  const channel =
    channelId &&
    interaction.guild.channels.cache.get(
      channelId
    );

  if (!channel) return false;

  const embed =
    new EmbedBuilder()
      .setTitle(
        "RICK SYSTEM | Identity Application"
      )
      .setDescription(
        `<@${interaction.user.id}>`
      )
      .addFields(
        {
          name: "Status",
          value: character.status,
          inline: false
        },
        {
          name: "Character Number",
          value: String(slot),
          inline: true
        },
        {
          name: "First Name",
          value: character.firstName,
          inline: true
        },
        {
          name: "Last Name",
          value: character.lastName,
          inline: true
        },
        {
          name: "Birthday",
          value: character.birthday,
          inline: true
        },
        {
          name: "Gender",
          value: character.gender,
          inline: true
        },
        {
          name: "Birth Place",
          value: character.birthPlace,
          inline: true
        },
        {
          name: "ID Number",
          value: character.id,
          inline: true
        }
      )
      .setFooter({
        text: "RICK SYSTEM"
      });

  const row =
    new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(
            `identity_accept_${interaction.user.id}_${slot}`
          )
          .setLabel("قبول")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(
            `identity_reject_${interaction.user.id}_${slot}`
          )
          .setLabel("رفض")
          .setStyle(ButtonStyle.Danger)
      );

  await channel.send({
    content: `<@${interaction.user.id}>`,
    embeds: [embed],
    components: [row]
  });

  return true;
}

async function logIdentity(guild, text) {
  const id =
    db.getSetting(
      "identityLogChannel"
    );

  const channel =
    id &&
    guild.channels.cache.get(id);

  if (channel) {
    await channel
      .send({
        content: text
      })
      .catch(() => {});
  }
}

client.once(
  Events.ClientReady,
  async bot => {
    console.log(
      `البوت يعمل: ${bot.user.tag}`
    );

    try {
      const rest =
        new REST({
          version: "10"
        }).setToken(
          config.token
        );

      await rest.put(
        Routes.applicationGuildCommands(
          config.clientId,
          config.guildId
        ),
        {
          body: commands
        }
      );

      console.log(
        "تم تسجيل أوامر RICK SYSTEM"
      );
    } catch (error) {
      console.error(error);
    }
  }
);

client.on(
  Events.InteractionCreate,
  async interaction => {
    try {

      /*
      |--------------------------------------------------------------------------
      | Slash Commands
      |--------------------------------------------------------------------------
      */

      if (
        interaction.isChatInputCommand()
      ) {

        if (
          adminCommands.includes(
            interaction.commandName
          ) &&
          !isAdmin(interaction)
        ) {
          return reply(
            interaction,
            "ليس لديك صلاحية لاستخدام هذا الأمر."
          );
        }

        const name =
          interaction.commandName;

        /*
        |--------------------------------------------------------------------------
        | HELP
        |--------------------------------------------------------------------------
        */

        if (name === "help") {

          const embed =
            new EmbedBuilder()
              .setTitle(
                "RICK SYSTEM | Help"
              )
              .setDescription(
                "الهويات — إنشاء وإدارة الشخصيات.\n" +
                "الأقيام — تسجيل الدخول والخروج.\n" +
                "الحقيبة — إدارة الأغراض.\n" +
                "المتجر — شراء الأغراض.\n\n" +
                "للإدارة:\n" +
                "إعداد الرومات والرتب.\n" +
                "إدارة المال والحقيبة والهويات."
              );

          return reply(
            interaction,
            null,
            {
              embeds: [embed]
            }
          );
        }

        /*
        |--------------------------------------------------------------------------
        | الهوية
        |--------------------------------------------------------------------------
        */

        if (name === "الهويات") {
          return interaction.reply({
            embeds: [
              identityEmbed()
            ],
            components: [
              identityMenu()
            ]
          });
        }

        /*
        |--------------------------------------------------------------------------
        | إعدادات الهوية
        |--------------------------------------------------------------------------
        */

        if (
          name === "نتائج-الهويات"
        ) {

          db.setSetting(
            "identityChannel",
            interaction.options
              .getChannel("الروم").id
          );

          return reply(
            interaction,
            "تم تحديد روم استقبال طلبات الهويات."
          );
        }

        if (
          name === "لوق-الهويات"
        ) {

          db.setSetting(
            "identityLogChannel",
            interaction.options
              .getChannel("الروم").id
          );

          return reply(
            interaction,
            "تم تحديد روم لوق الهويات."
          );
        }

        if (
          name === "رتبة-الهويات"
        ) {

          db.setSetting(
            "identityRole",
            interaction.options
              .getRole("الرتبة").id
          );

          return reply(
            interaction,
            "تم تحديد رتبة الهويات."
          );
        }

        if (
          name === "مسؤول-الهويات"
        ) {

          db.setSetting(
            "identityStaffRole",
            interaction.options
              .getRole("الرتبة").id
          );

          return reply(
            interaction,
            "تم تحديد رتبة مسؤولي الهويات."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | الأقيام
        |--------------------------------------------------------------------------
        */

        if (
          name === "مسؤول-الأقيام"
        ) {

          db.setSetting(
            "sessionStaffRole",
            interaction.options
              .getRole("الرتبة").id
          );

          return reply(
            interaction,
            "تم تحديد رتبة مسؤولي الأقيام."
          );
        }

        if (
          name === "روم-الأقيام"
        ) {

          const settings = [
            [
              "الإشعارات",
              "sessionNoticeChannel"
            ],
            [
              "التنبيهات",
              "sessionAlertChannel"
            ],
            [
              "التسجيلات",
              "sessionChannel"
            ],
            [
              "اللوق",
              "sessionLogChannel"
            ]
          ];

          for (
            const [
              option,
              setting
            ] of settings
          ) {
            db.setSetting(
              setting,
              interaction.options
                .getChannel(option).id
            );
          }

          return reply(
            interaction,
            "تم حفظ جميع رومات الأقيام."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | رسائل الأنظمة
        |--------------------------------------------------------------------------
        */

        if (
          name === "رسايل-الأنظمة" ||
          name === "send-give"
        ) {

          const system =
            interaction.options
              .getString("النظام");

          if (
            name === "send-give"
          ) {

            const embed =
              new EmbedBuilder()
                .setTitle(
                  interaction.options
                    .getString("العنوان")
                )
                .setDescription(
                  interaction.options
                    .getString("الوصف")
                );

            const attachment =
              interaction.options
                .getAttachment("الصورة");

            if (attachment) {
              embed.setImage(
                attachment.url
              );
            }

            return interaction.reply({
              embeds: [embed]
            });
          }

          if (
            system === "identity"
          ) {
            return interaction.reply({
              embeds: [
                identityEmbed()
              ],
              components: [
                identityMenu()
              ]
            });
          }

          if (
            system === "inventory"
          ) {

            const embed =
              new EmbedBuilder()
                .setTitle(
                  "RICK SYSTEM | Inventory"
                )
                .setDescription(
                  "اختر الحقيبة من خلال نظام الشخصية."
                );

            const image =
              db.getSetting(
                "images.inventory"
              );

            if (image) {
              embed.setImage(image);
            }

            return interaction.reply({
              embeds: [embed]
            });
          }

          if (
            system === "shop"
          ) {

            const shop =
              db.getShop();

            const description =
              shop.length
                ? shop.map(
                    item =>
                      `${item.emoji} **${item.name}** — ${item.price}$`
                  ).join("\n")
                : "لا توجد أغراض في المتجر.";

            return interaction.reply({
              embeds: [
                new EmbedBuilder()
                  .setTitle(
                    "RICK SYSTEM | Shop"
                  )
                  .setDescription(
                    description
                  )
              ]
            });
          }

          return interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setTitle(
                  "RICK SYSTEM | Sessions"
                )
                .setDescription(
                  "لوحة التحكم الخاصة بالأقيام."
                )
            ]
          });
        }

        /*
        |--------------------------------------------------------------------------
        | إضافة غرض
        |--------------------------------------------------------------------------
        */

        if (
          name === "add-item"
        ) {

          const member =
            interaction.options
              .getUser("العضو");

          const slot =
            interaction.options
              .getInteger("الشخصية");

          const itemName =
            interaction.options
              .getString("الاسم");

          const emoji =
            interaction.options
              .getString("الايموجي");

          const quantity =
            interaction.options
              .getInteger("الكمية");

          if (
            !db.getCharacter(
              member.id,
              slot
            )
          ) {
            return reply(
              interaction,
              "هذه الشخصية غير موجودة."
            );
          }

          db.addItem(
            member.id,
            slot,
            {
              id:
                `${itemName}-${Date.now()}`,
              name: itemName,
              emoji,
              quantity
            }
          );

          return reply(
            interaction,
            `تمت إضافة ${emoji} ${itemName} ×${quantity} إلى حقيبة <@${member.id}>.`
          );
        }

        /*
        |--------------------------------------------------------------------------
        | إضافة المال
        |--------------------------------------------------------------------------
        */

        if (
          name === "add-money"
        ) {

          const member =
            interaction.options
              .getUser("العضو");

          const slot =
            interaction.options
              .getInteger("الشخصية");

          const amount =
            interaction.options
              .getInteger("المبلغ");

          const type =
            interaction.options
              .getString("المكان");

          if (
            !db.getCharacter(
              member.id,
              slot
            )
          ) {
            return reply(
              interaction,
              "هذه الشخصية غير موجودة."
            );
          }

          if (
            !db.addMoney(
              member.id,
              slot,
              amount,
              type
            )
          ) {
            return reply(
              interaction,
              "تعذر إضافة المبلغ."
            );
          }

          return reply(
            interaction,
            `تمت إضافة ${amount}$ إلى ${type} للشخصية ${slot}.`
          );
        }

        /*
        |--------------------------------------------------------------------------
        | تصفير المال
        |--------------------------------------------------------------------------
        */

        if (
          name === "تصفير-المال"
        ) {

          const member =
            interaction.options
              .getUser("العضو");

          const slot =
            interaction.options
              .getInteger("الشخصية");

          return reply(
            interaction,
            db.clearMoney(
              member.id,
              slot
            )
              ? "تم تصفير الكاش والبنك."
              : "الشخصية غير موجودة."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | تصفير الحقيبة
        |--------------------------------------------------------------------------
        */

        if (
          name === "تصفير-الحقيبة"
        ) {

          const member =
            interaction.options
              .getUser("العضو");

          const slot =
            interaction.options
              .getInteger("الشخصية");

          return reply(
            interaction,
            db.clearInventory(
              member.id,
              slot
            )
              ? "تم تصفير الحقيبة."
              : "الشخصية غير موجودة."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | حذف هوية
        |--------------------------------------------------------------------------
        */

        if (
          name === "حذف-هوية"
        ) {

          const member =
            interaction.options
              .getUser("العضو");

          const slot =
            interaction.options
              .getInteger("الشخصية");

          return reply(
            interaction,
            db.deleteCharacter(
              member.id,
              slot
            )
              ? `تم حذف الشخصية ${slot} من <@${member.id}>.`
              : "الشخصية غير موجودة."
          );
        }

        /*
        |--------------------------------------------------------------------------
        | حذف جميع الهويات
        |--------------------------------------------------------------------------
        */

        if (
          name === "حذف-الهويات"
        ) {

          const member =
            interaction.options
              .getUser("العضو");

          const row =
            new ActionRowBuilder()
              .addComponents(
                new ButtonBuilder()
                  .setCustomId(
                    `delete_all_yes_${member.id}`
                  )
                  .setLabel("نعم")
                  .setStyle(
                    ButtonStyle.Danger
                  ),

                new ButtonBuilder()
                  .setCustomId(
                    `delete_all_no_${member.id}`
                  )
                  .setLabel("لا")
                  .setStyle(
                    ButtonStyle.Secondary
                  )
              );

          return interaction.reply({
            content:
              `هل أنت متأكد من حذف جميع هويات <@${member.id}>؟`,
            components: [row],
            ephemeral: true
          });
        }
      }

      /*
      |--------------------------------------------------------------------------
      | القوائم
      |--------------------------------------------------------------------------
      */

      if (
        interaction.isStringSelectMenu()
      ) {

        if (
          interaction.customId ===
          "identity_main"
        ) {

          const value =
            interaction.values[0];

          if (
            value === "create"
          ) {

            const user =
              db.getUser(
                interaction.user.id
              );

            const used =
              Object.values(
                user.characters
              ).filter(Boolean).length;

            if (used >= 3) {
              return reply(
                interaction,
                "لقد وصلت إلى الحد الأقصى لعدد الشخصيات."
              );
            }

            return reply(
              interaction,
              "اختر الشخصية التي تريد إنشاءها:",
              {
                components: [
                  slotMenu(
                    interaction.user.id
                  )
                ]
              }
            );
          }

          if (
            value === "show"
          ) {

            const character =
              db.getCurrentCharacter(
                interaction.user.id
              );

            if (!character) {
              return reply(
                interaction,
                "لا توجد شخصية مسجل دخول بها حالياً."
              );
            }

            const buffer =
              await canvas.createIdentity(
                character,
                identityImage(
                  character.slot || 1
                )
              );

            return interaction.reply({
              files: [
                new AttachmentBuilder(
                  buffer,
                  {
                    name:
                      "identity.png"
                  }
                )
              ],
              ephemeral: true
            });
          }

          if (
            value === "login"
          ) {

            const user =
              db.getUser(
                interaction.user.id
              );

            if (
              !user.currentCharacter
            ) {
              return reply(
                interaction,
                "اختر شخصية أولاً."
              );
            }

            if (
              user.currentSession
            ) {
              return reply(
                interaction,
                "أنت مسجل دخول بالفعل."
              );
            }

            if (
              !db.setSession(
                interaction.user.id,
                true
              )
            ) {
              return reply(
                interaction,
                "تعذر تسجيل الدخول."
              );
            }

            return reply(
              interaction,
              "تم تسجيل دخولك بنجاح."
            );
          }

          if (
            value === "logout"
          ) {

            if (
              !db.isLoggedIn(
                interaction.user.id
              )
            ) {
              return reply(
                interaction,
                "أنت لم تسجل دخولك بعد."
              );
            }

            db.setSession(
              interaction.user.id,
              false
            );

            return reply(
              interaction,
              "تم تسجيل خروجك بنجاح."
            );
          }
        }

        if (
          interaction.customId ===
          "character_slot"
        ) {

          const slot =
            Number(
              interaction.values[0]
            );

          if (
            db.getCharacter(
              interaction.user.id,
              slot
            )
          ) {
            return reply(
              interaction,
              "هذه الشخصية مستخدمة بالفعل."
            );
          }

          return interaction.showModal(
            characterModal(slot)
          );
        }
      }

      /*
      |--------------------------------------------------------------------------
      | إنشاء الهوية
      |--------------------------------------------------------------------------
      */

      if (
        interaction.isModalSubmit() &&
        interaction.customId.startsWith(
          "create_character_"
        )
      ) {

        const slot =
          Number(
            interaction.customId
              .split("_")
              .pop()
          );

        const firstName =
          interaction.fields
            .getTextInputValue(
              "firstName"
            )
            .trim();

        const lastName =
          interaction.fields
            .getTextInputValue(
              "lastName"
            )
            .trim();

        const birthday =
          interaction.fields
            .getTextInputValue(
              "birthday"
            )
            .trim();

        const birthPlace =
          interaction.fields
            .getTextInputValue(
              "birthPlace"
            )
            .trim();

        const gender =
          interaction.fields
            .getTextInputValue(
              "gender"
            )
            .trim()
            .toLowerCase();

        if (
          !validName(firstName) ||
          !validName(lastName)
        ) {
          return reply(
            interaction,
            "الاسم واللقب يجب أن يحتويان على حروف فقط وبحد أقصى 20 حرفاً."
          );
        }

        if (
          !validBirthday(
            birthday
          )
        ) {
          return reply(
            interaction,
            "تاريخ الميلاد غير صحيح. استخدم الصيغة: 4/3/2006"
          );
        }

        if (
          !birthPlace ||
          /^\d+$/.test(
            birthPlace
          )
        ) {
          return reply(
            interaction,
            "مكان الميلاد غير صحيح."
          );
        }

        if (
          !["male", "female"].includes(
            gender
          )
        ) {
          return reply(
            interaction,
            "الجنس يجب أن يكون Male أو Female."
          );
        }

        if (
          db.getCharacter(
            interaction.user.id,
            slot
          )
        ) {
          return reply(
            interaction,
            "هذه الشخصية مستخدمة بالفعل."
          );
        }

        const character = {
          slot,
          id: generateId(),

          firstName,
          lastName,
          birthday,
          birthPlace,

          gender:
            gender === "male"
              ? "Male"
              : "Female",

          job: "Citizen",

          cash: 5000,
          bank: 0,

          inventory: [],

          status: "Pending",

          createdAt:
            new Date().toISOString()
        };

        db.setCharacter(
          interaction.user.id,
          slot,
          character
        );

        const sent =
          await identityApplication(
            interaction,
            character,
            slot
          );

        if (!sent) {
          return reply(
            interaction,
            "تم حفظ الهوية، لكن لم يتم تحديد روم استقبال الطلبات."
          );
        }

        return reply(
          interaction,
          "تم إرسال طلب هويتك إلى الإدارة، انتظر القبول."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | رفض الهوية
      |--------------------------------------------------------------------------
      */

      if (
        interaction.isModalSubmit() &&
        interaction.customId.startsWith(
          "identity_reject_"
        )
      ) {

        if (
          !staff(
            interaction,
            "identityStaffRole"
          )
        ) {
          return reply(
            interaction,
            "ليس لديك صلاحية لإدارة الهويات."
          );
        }

        const parts =
          interaction.customId
            .split("_");

        const userId =
          parts[2];

        const slot =
          Number(parts[3]);

        const reason =
          interaction.fields
            .getTextInputValue(
              "reason"
            );

        const character =
          db.getCharacter(
            userId,
            slot
          );

        if (!character) {
          return reply(
            interaction,
            "الهوية غير موجودة."
          );
        }

        db.setCharacterStatus(
          userId,
          slot,
          "Rejected",
          reason
        );

        await logIdentity(
          interaction.guild,
          `تم رفض هوية <@${userId}> للشخصية ${slot}. السبب: ${reason}`
        );

        try {
          const user =
            await client.users.fetch(
              userId
            );

          await user.send(
            `تم رفض طلب الهوية رقم ${slot}.\nالسبب: ${reason}`
          );
        } catch {}

        return reply(
          interaction,
          "تم رفض الهوية وإرسال سبب الرفض للعضو."
        );
      }

      /*
      |--------------------------------------------------------------------------
      | الأزرار
      |--------------------------------------------------------------------------
      */

      if (
        interaction.isButton()
      ) {

        /*
        | قبول الهوية
        */

        if (
          interaction.customId.startsWith(
            "identity_accept_"
          )
        ) {

          if (
            !staff(
              interaction,
              "identityStaffRole"
            )
          ) {
            return reply(
              interaction,
              "ليس لديك صلاحية لقبول الهويات."
            );
          }

          const parts =
            interaction.customId
              .split("_");

          const userId =
            parts[2];

          const slot =
            Number(parts[3]);

          const character =
            db.getCharacter(
              userId,
              slot
            );

          if (!character) {
            return reply(
              interaction,
              "الهوية غير موجودة."
            );
          }

          db.setCharacterStatus(
            userId,
            slot,
            "Accepted"
          );

          character.slot =
            slot;

          /*
          | إعطاء رتبة الهوية
          */

          const roleId =
            db.getSetting(
              "identityRole"
            );

          if (roleId) {
            try {
              const member =
                await interaction.guild
                  .members.fetch(
                    userId
                  );

              await member.roles.add(
                roleId
              );
            } catch (error) {
              console.error(
                "Role error:",
                error.message
              );
            }
          }

          /*
          | إرسال الهوية في الخاص
          */

          try {
            const user =
              await client.users.fetch(
                userId
              );

            const buffer =
              await canvas.createIdentity(
                character,
                identityImage(
                  slot
                )
              );

            await user.send({
              content:
                "تم قبول هويتك في RICK SYSTEM.",
              files: [
                new AttachmentBuilder(
                  buffer,
                  {
                    name:
                      "identity.png"
                  }
                )
              ]
            });
          } catch (error) {
            console.error(
              "DM error:",
              error.message
            );
          }

          await logIdentity(
            interaction.guild,
            `تم قبول هوية <@${userId}> للشخصية ${slot}.`
          );

          const embed =
            EmbedBuilder.from(
              interaction
                .message
                .embeds[0]
            ).setFields(
              interaction
                .message
                .embeds[0]
                .fields
                .map(
                  field =>
                    field.name === "Status"
                      ? {
                          ...field,
                          value:
                            "Accepted"
                        }
                      : field
                )
            );

          return interaction.update({
            embeds: [embed],
            components: []
          });
        }

        /*
        | رفض الهوية
        */

        if (
          interaction.customId.startsWith(
            "identity_reject_"
          )
        ) {

          if (
            !staff(
              interaction,
              "identityStaffRole"
            )
          ) {
            return reply(
              interaction,
              "ليس لديك صلاحية لرفض الهويات."
            );
          }

          const modal =
            new ModalBuilder()
              .setCustomId(
                interaction.customId
              )
              .setTitle(
                "رفض الهوية"
              );

          const reason =
            new TextInputBuilder()
              .setCustomId(
                "reason"
              )
              .setLabel(
                "سبب الرفض"
              )
              .setStyle(
                TextInputStyle.Paragraph
              )
              .setRequired(true)
              .setMaxLength(1000);

          modal.addComponents(
            new ActionRowBuilder()
              .addComponents(
                reason
              )
          );

          return interaction.showModal(
            modal
          );
        }

        /*
        | حذف كل الهويات
        */

        if (
          interaction.customId.startsWith(
            "delete_all_yes_"
          )
        ) {

          const userId =
            interaction.customId
              .split("_")
              .pop();

          db.deleteAllCharacters(
            userId
          );

          return interaction.update({
            content:
              "تم حذف جميع هويات العضو.",
            components: []
          });
        }

        if (
          interaction.customId.startsWith(
            "delete_all_no_"
          )
        ) {

          return interaction.update({
            content:
              "تم إلغاء العملية.",
            components: []
          });
        }
      }

    } catch (error) {

      console.error(error);

      if (
        !interaction.replied &&
        !interaction.deferred
      ) {
        await reply(
          interaction,
          "حدث خطأ أثناء تنفيذ العملية."
        ).catch(() => {});
      }
    }
  }
);

client.login(
  config.token
);
